<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Capsule;
use App\Services\CapsuleUnlocker;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CapsuleController extends Controller
{
    public function __construct(private CapsuleUnlocker $unlocker) {}

    /** Capsules are strictly private: anyone but the owner (admins included) gets 404. */
    private function owned(Request $request, Capsule $capsule): Capsule
    {
        abort_unless($capsule->isOwnedBy($request->user()), 404, 'Capsule not found.');
        $this->unlocker->unlock($capsule);   // lazy unlock if the scheduler has not run yet

        return $capsule->refresh();
    }

    private function rules(): array
    {
        return [
            'type' => ['required', Rule::in(Capsule::TYPES)],
            'category' => ['required', Rule::in(Capsule::CATEGORIES)],
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'content' => ['required', 'string', 'max:20000'],
            'unlock_at' => ['required', 'date', function ($attr, $value, $fail) {
                if (Carbon::parse($value)->lte(now()->addMinute())) {
                    $fail('The unlock time must be at least 1 minute in the future.');
                }
            }],
            'recipient_name' => ['required', 'string', 'max:100'],
            'recipient_email' => ['required', 'email', 'max:150'],
            'lock' => ['nullable', 'boolean'],
            'files' => ['nullable', 'array', 'max:5'],
            'files.*' => ['file', 'max:15360', 'mimes:jpg,jpeg,png,gif,webp,mp4,webm,mov,mp3,wav,ogg,m4a,pdf'],
        ];
    }

    public function index(Request $request)
    {
        $user = $request->user();
        $this->unlockOwnDue($user->id);

        $q = Capsule::where('user_id', $user->id)->withCount('attachments')->with(['recipients', 'deliveryRecords']);
        if ($s = $request->query('q')) {
            $q->where(fn ($w) => $w->where('title', 'like', "%{$s}%")->orWhere('description', 'like', "%{$s}%"));
        }
        foreach (['type', 'category', 'status'] as $f) {
            if ($v = $request->query($f)) {
                $q->where($f, $v);
            }
        }
        $sort = in_array($request->query('sort'), ['unlock_at', 'created_at', 'title']) ? $request->query('sort') : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';
        $q->orderBy($sort, $dir);

        return response()->json($q->limit(300)->get()->map->present());
    }

    public function received(Request $request)
    {
        $user = $request->user();
        $list = Capsule::where('type', 'message')->where('status', 'unlocked')->where('user_id', '!=', $user->id)
            ->whereHas('recipients', fn ($r) => $r->where('email', $user->email))
            ->with('user:id,name')->withCount('attachments')->latest('unlocked_at')->get();

        return response()->json($list->map(fn ($c) => $c->present(true)));
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $user = $request->user();
        $lock = $request->boolean('lock');

        $capsule = DB::transaction(function () use ($request, $data, $user, $lock) {
            $c = Capsule::create([
                'user_id' => $user->id,
                'type' => $data['type'],
                'category' => $data['category'],
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'content' => $data['content'],
                'unlock_at' => Carbon::parse($data['unlock_at'])->utc(),
                'status' => $lock ? 'locked' : 'draft',
                'locked_at' => $lock ? now() : null,
                'share_token' => (string) Str::uuid() . bin2hex(random_bytes(8)),
            ]);
            $this->syncRecipient($c, $data, $user);
            $this->storeFiles($request, $c);

            return $c;
        });
        ActivityLog::record($user->id, 'capsule.created', "Capsule #{$capsule->id} ({$capsule->status})");

        return response()->json($capsule->fresh()->present(true), 201);
    }

    public function show(Request $request, Capsule $capsule)
    {
        $capsule = $this->owned($request, $capsule);

        return response()->json($capsule->load('attachments')->present(true));
    }

    public function update(Request $request, Capsule $capsule)
    {
        $capsule = $this->owned($request, $capsule);
        abort_unless($capsule->status === 'draft', 403, 'Locked capsules cannot be edited.');
        $data = $request->validate($this->rules());
        $user = $request->user();

        DB::transaction(function () use ($request, $capsule, $data, $user) {
            $lock = $request->boolean('lock');
            $capsule->update([
                'type' => $data['type'], 'category' => $data['category'], 'title' => $data['title'],
                'description' => $data['description'] ?? null, 'content' => $data['content'],
                'unlock_at' => Carbon::parse($data['unlock_at'])->utc(),
                'status' => $lock ? 'locked' : 'draft', 'locked_at' => $lock ? now() : null,
                'share_token' => $capsule->share_token ?: ((string) Str::uuid() . bin2hex(random_bytes(8))),
            ]);
            $this->syncRecipient($capsule, $data, $user);
            $this->storeFiles($request, $capsule);
        });

        return response()->json($capsule->fresh()->load('attachments')->present(true));
    }

    public function destroy(Request $request, Capsule $capsule)
    {
        $capsule = $this->owned($request, $capsule);
        abort_unless($capsule->status === 'draft', 403, 'Locked capsules cannot be deleted.');
        Storage::disk('local')->deleteDirectory("capsules/{$capsule->id}");
        $capsule->delete();
        ActivityLog::record($request->user()->id, 'capsule.deleted', "Draft #{$capsule->id} deleted");

        return response()->json(['message' => 'Capsule deleted.']);
    }

    /** Confirm and seal a draft. After this it cannot be edited, deleted or opened early. */
    public function lock(Request $request, Capsule $capsule)
    {
        $capsule = $this->owned($request, $capsule);
        abort_unless($capsule->status === 'draft', 422, 'Only drafts can be locked.');
        abort_if($capsule->unlock_at === null || $capsule->unlock_at->lte(now()->addMinute()), 422, 'Choose an unlock time at least 1 minute in the future before locking.');

        $capsule->update(['status' => 'locked', 'locked_at' => now()]);
        ActivityLog::record($request->user()->id, 'capsule.locked', "Capsule #{$capsule->id} locked");

        return response()->json($capsule->fresh()->present(true));
    }

    /** Public read-only link: the capsule content is exposed only after its unlock time. */
    public function shared(string $token)
    {
        $capsule = Capsule::where('share_token', $token)->firstOrFail();
        $this->unlocker->unlock($capsule);
        $capsule->refresh();
        if ($capsule->status !== 'unlocked') {
            return response()->json([
                'locked' => true,
                'title' => $capsule->title,
                'unlock_at' => $capsule->unlock_at?->toIso8601String(),
                'server_time' => now()->toIso8601String(),
            ]);
        }

        $capsule->load(['user:id,name', 'attachments']);
        return response()->json([
            'locked' => false,
            'title' => $capsule->title,
            'description' => $capsule->description,
            'content' => $capsule->content,
            'type' => $capsule->type,
            'sender' => $capsule->user?->name,
            'unlocked_at' => $capsule->unlocked_at?->toIso8601String(),
            'attachments' => $capsule->attachments->map(fn ($a) => [
                'id' => $a->id, 'name' => $a->original_name, 'kind' => $a->kind,
                'download_url' => rtrim(env('APP_URL', 'http://localhost:8000'), '/') . '/api/shared-capsules/' . $token . '/attachments/' . $a->id,
            ])->values(),
        ]);
    }

    public function sharedAttachment(string $token, \App\Models\Attachment $attachment)
    {
        $capsule = Capsule::where('share_token', $token)->where('status', 'unlocked')->firstOrFail();
        abort_unless($attachment->capsule_id === $capsule->id, 404);
        abort_unless(Storage::disk('local')->exists($attachment->path), 404);
        return Storage::disk('local')->download($attachment->path, $attachment->original_name);
    }

    public function dashboard(Request $request)
    {
        $uid = $request->user()->id;
        $this->unlockOwnDue($uid);
        $base = fn () => Capsule::where('user_id', $uid)->withCount('attachments')->with(['recipients', 'deliveryRecords']);

        return response()->json([
            'stats' => [
                'total' => Capsule::where('user_id', $uid)->count(),
                'locked' => Capsule::where('user_id', $uid)->where('status', 'locked')->count(),
                'unlocked' => Capsule::where('user_id', $uid)->where('status', 'unlocked')->count(),
                'draft' => Capsule::where('user_id', $uid)->where('status', 'draft')->count(),
                'milestones' => Capsule::where('user_id', $uid)->where('type', 'milestone')->count(),
            ],
            'recent' => $base()->latest()->limit(5)->get()->map->present(),
            'upcoming' => $base()->where('status', 'locked')->orderBy('unlock_at')->limit(5)->get()->map->present(),
            'milestones' => $base()->where('type', 'milestone')->where('status', 'locked')->orderBy('unlock_at')->limit(4)->get()->map->present(),
        ]);
    }

    private function unlockOwnDue(int $userId): void
    {
        Capsule::where('user_id', $userId)->where('status', 'locked')->where('unlock_at', '<=', now())
            ->pluck('id')->each(fn ($id) => $this->unlocker->unlock($id));
    }

    private function syncRecipient(Capsule $capsule, array $data, $user): void
    {
        $capsule->recipients()->delete();
        $isMessage = $data['type'] === 'message';
        $capsule->recipients()->create([
            'name' => $data['recipient_name'],
            'email' => $data['recipient_email'],
        ]);
    }

    private function storeFiles(Request $request, Capsule $capsule): void
    {
        foreach ($request->file('files', []) as $file) {
            $mime = $file->getMimeType() ?: 'application/octet-stream';
            $size = $file->getSize();
            $name = $file->getClientOriginalName();
            $kind = str_starts_with($mime, 'image/') ? 'image' : (str_starts_with($mime, 'video/') ? 'video' : (str_starts_with($mime, 'audio/') ? 'audio' : 'document'));
            $capsule->attachments()->create([
                'original_name' => $name, 'mime_type' => $mime, 'size' => $size, 'kind' => $kind,
                'path' => $file->store("capsules/{$capsule->id}", 'local'),   // private disk, not web-accessible
            ]);
        }
    }
}
