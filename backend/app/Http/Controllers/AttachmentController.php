<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Services\CapsuleUnlocker;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AttachmentController extends Controller
{
    public function download(Request $request, Attachment $attachment, CapsuleUnlocker $unlocker)
    {
        $user = $request->user();
        $capsule = $attachment->capsule;
        $unlocker->unlock($capsule);
        $capsule->refresh();

        $owner = $capsule->isOwnedBy($user);
        $recipient = ! $owner && $capsule->status === 'unlocked'
            && $capsule->recipients()->where('email', $user->email)->exists();
        abort_unless($owner || $recipient, 404);
        abort_if($capsule->status === 'locked', 403, 'This capsule is still locked.');
        abort_unless(Storage::disk('local')->exists($attachment->path), 404);

        return Storage::disk('local')->download($attachment->path, $attachment->original_name);
    }

    public function destroy(Request $request, Attachment $attachment)
    {
        $capsule = $attachment->capsule;
        abort_unless($capsule->isOwnedBy($request->user()), 404);
        abort_unless($capsule->status === 'draft', 403, 'Locked capsules cannot be changed.');
        Storage::disk('local')->delete($attachment->path);
        $attachment->delete();

        return response()->json(['message' => 'Attachment removed.']);
    }
}
