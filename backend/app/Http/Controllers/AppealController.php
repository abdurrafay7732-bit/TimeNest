<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\AppealRequest;
use App\Models\Capsule;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AppealController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            AppealRequest::where('user_id', $request->user()->id)->with('capsule:id,title,unlock_at')->latest()->get()
                ->map(fn ($a) => [
                    'id' => $a->id, 'capsule_id' => $a->capsule_id, 'capsule_title' => $a->capsule?->title,
                    'current_unlock_at' => $a->capsule?->unlock_at?->toIso8601String(),
                    'requested_unlock_at' => $a->requested_unlock_at->toIso8601String(),
                    'reason' => $a->reason, 'status' => $a->status, 'admin_note' => $a->admin_note,
                    'created_at' => $a->created_at->toIso8601String(),
                ])
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'capsule_id' => ['required', 'integer'],
            'requested_unlock_at' => ['required', 'date'],
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
        ]);
        $capsule = Capsule::where('id', $data['capsule_id'])->where('user_id', $request->user()->id)->first();
        if (! $capsule || $capsule->status !== 'locked') {
            throw ValidationException::withMessages(['capsule_id' => ['Choose one of your locked capsules.']]);
        }
        $when = Carbon::parse($data['requested_unlock_at'])->utc();
        if ($when->lte(now()->addMinute())) {
            throw ValidationException::withMessages(['requested_unlock_at' => ['The new date must be in the future.']]);
        }
        if (AppealRequest::where('capsule_id', $capsule->id)->where('status', 'pending')->exists()) {
            throw ValidationException::withMessages(['capsule_id' => ['This capsule already has a pending appeal.']]);
        }
        $appeal = AppealRequest::create([
            'capsule_id' => $capsule->id, 'user_id' => $request->user()->id,
            'requested_unlock_at' => $when, 'reason' => $data['reason'],
        ]);
        ActivityLog::record($request->user()->id, 'appeal.submitted', "Appeal #{$appeal->id} for capsule #{$capsule->id}");

        return response()->json(['message' => 'Appeal submitted.', 'id' => $appeal->id], 201);
    }
}
