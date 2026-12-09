<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\AppealRequest;
use App\Models\Capsule;
use App\Models\DeliveryRecord;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

/**
 * Admin endpoints only ever expose METADATA (counts, titles, dates, statuses).
 * They never select capsule `content` and never serve attachments.
 */
class AdminController extends Controller
{
    public function stats()
    {
        return response()->json([
            'users' => User::where('role', 'user')->count(),
            'active_users' => User::where('role', 'user')->where('is_active', true)->count(),
            'capsules' => [
                'total' => Capsule::count(),
                'draft' => Capsule::where('status', 'draft')->count(),
                'locked' => Capsule::where('status', 'locked')->count(),
                'unlocked' => Capsule::where('status', 'unlocked')->count(),
            ],
            'by_type' => Capsule::selectRaw('type, count(*) as total')->groupBy('type')->pluck('total', 'type'),
            'deliveries' => DeliveryRecord::selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
            'pending_appeals' => AppealRequest::where('status', 'pending')->count(),
            'activity' => ActivityLog::with('user:id,name')->latest()->limit(15)->get()->map(fn ($a) => [
                'id' => $a->id, 'action' => $a->action, 'description' => $a->description,
                'user' => $a->user?->name, 'at' => $a->created_at->toIso8601String(),
            ]),
        ]);
    }

    public function users(Request $request)
    {
        $q = User::withCount('capsules')->orderBy('created_at', 'desc');
        if ($s = $request->query('q')) {
            $q->where(fn ($w) => $w->where('name', 'like', "%{$s}%")->orWhere('email', 'like', "%{$s}%"));
        }

        return response()->json($q->limit(300)->get()->map(fn ($u) => [
            'id' => $u->id, 'name' => $u->name, 'email' => $u->email, 'role' => $u->role,
            'is_active' => $u->is_active, 'capsules_count' => $u->capsules_count,
            'created_at' => $u->created_at->toIso8601String(),
        ]));
    }

    public function updateUser(Request $request, User $user)
    {
        $data = $request->validate(['is_active' => ['required', 'boolean']]);
        if ($user->id === $request->user()->id || $user->isAdmin()) {
            throw ValidationException::withMessages(['is_active' => ['Administrator accounts cannot be changed here.']]);
        }
        $user->update($data);
        if (! $data['is_active']) {
            $user->tokens()->delete();
        }
        ActivityLog::record($request->user()->id, 'admin.user_'.($data['is_active'] ? 'activated' : 'suspended'), $user->email);

        return response()->json(['message' => 'User updated.']);
    }

    public function destroyUser(Request $request, User $user)
    {
        if ($user->id === $request->user()->id || $user->isAdmin()) {
            throw ValidationException::withMessages(['user' => ['Administrator accounts cannot be deleted.']]);
        }
        foreach ($user->capsules()->pluck('id') as $id) {
            Storage::disk('local')->deleteDirectory("capsules/{$id}");
        }
        ActivityLog::record($request->user()->id, 'admin.user_deleted', $user->email);
        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    public function deliveries()
    {
        return response()->json(
            DeliveryRecord::with(['capsule:id,title,unlock_at', 'recipient:id,email'])->latest()->limit(100)->get()->map(fn ($d) => [
                'id' => $d->id, 'capsule_id' => $d->capsule_id, 'capsule_title' => $d->capsule?->title,
                'recipient_email' => $d->recipient?->email, 'status' => $d->status,
                'sent_at' => $d->sent_at?->toIso8601String(), 'error' => $d->error,
            ])
        );
    }

    public function appeals()
    {
        return response()->json(
            AppealRequest::with(['user:id,name,email', 'capsule:id,title,unlock_at,status'])->orderByRaw("status = 'pending' desc")->latest()->limit(200)->get()
                ->map(fn ($a) => [
                    'id' => $a->id, 'user' => $a->user?->name, 'user_email' => $a->user?->email,
                    'capsule_id' => $a->capsule_id, 'capsule_title' => $a->capsule?->title,
                    'current_unlock_at' => $a->capsule?->unlock_at?->toIso8601String(),
                    'requested_unlock_at' => $a->requested_unlock_at->toIso8601String(),
                    'reason' => $a->reason, 'status' => $a->status, 'admin_note' => $a->admin_note,
                    'created_at' => $a->created_at->toIso8601String(),
                ])
        );
    }

    public function approveAppeal(Request $request, AppealRequest $appeal)
    {
        $data = $request->validate(['admin_note' => ['nullable', 'string', 'max:500']]);
        abort_unless($appeal->status === 'pending', 422, 'This appeal was already reviewed.');
        $capsule = $appeal->capsule;
        if ($capsule->status !== 'locked' || $appeal->requested_unlock_at->lte(now()->addMinute())) {
            throw ValidationException::withMessages(['appeal' => ['The capsule is no longer locked or the requested date has passed.']]);
        }
        $capsule->update(['unlock_at' => $appeal->requested_unlock_at]);
        $this->review($request, $appeal, 'approved', $data['admin_note'] ?? null);

        return response()->json(['message' => 'Appeal approved. Unlock date updated.']);
    }

    public function rejectAppeal(Request $request, AppealRequest $appeal)
    {
        $data = $request->validate(['admin_note' => ['required', 'string', 'max:500']]);
        abort_unless($appeal->status === 'pending', 422, 'This appeal was already reviewed.');
        $this->review($request, $appeal, 'rejected', $data['admin_note']);

        return response()->json(['message' => 'Appeal rejected.']);
    }

    private function review(Request $request, AppealRequest $appeal, string $status, ?string $note): void
    {
        $appeal->update(['status' => $status, 'admin_note' => $note, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()]);
        ActivityLog::record($request->user()->id, "admin.appeal_{$status}", "Appeal #{$appeal->id}");
    }
}
