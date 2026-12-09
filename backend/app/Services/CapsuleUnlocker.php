<?php

namespace App\Services;

use App\Mail\CapsuleUnlockedMail;
use App\Models\ActivityLog;
use App\Models\Capsule;
use App\Models\DeliveryRecord;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class CapsuleUnlocker
{
    /** Unlock every capsule whose time has arrived. Returns how many were unlocked. */
    public function unlockDue(): int
    {
        $count = 0;
        Capsule::where('status', 'locked')->where('unlock_at', '<=', now())->pluck('id')->each(function ($id) use (&$count) {
            if ($this->unlock($id)) {
                $count++;
            }
        });

        return $count;
    }

    /**
     * Unlock one capsule (idempotent). The row lock + status check + the unique
     * (capsule_id, recipient_id) index prevent duplicate emails.
     */
    public function unlock(int|Capsule $capsule): bool
    {
        $id = $capsule instanceof Capsule ? $capsule->id : $capsule;

        return DB::transaction(function () use ($id) {
            $c = Capsule::whereKey($id)->lockForUpdate()->first();
            if (! $c || $c->status !== 'locked' || $c->unlock_at === null || $c->unlock_at->isFuture()) {
                return false;
            }

            $c->update([
                'status' => 'unlocked',
                'unlocked_at' => now(),
                'share_token' => $c->share_token ?: (string) Str::uuid() . bin2hex(random_bytes(8)),
            ]);
            ActivityLog::record($c->user_id, 'capsule.unlocked', "Capsule #{$c->id} unlocked");

            foreach ($c->recipients as $recipient) {
                $record = DeliveryRecord::firstOrCreate(['capsule_id' => $c->id, 'recipient_id' => $recipient->id]);
                if ($record->status === 'sent') {
                    continue;
                }
                try {
                    Mail::to($recipient->email)->send(new CapsuleUnlockedMail($c, $recipient));
                    $record->update(['status' => 'sent', 'sent_at' => now(), 'error' => null]);
                } catch (\Throwable $e) {
                    $record->update(['status' => 'failed', 'error' => Str::limit($e->getMessage(), 500)]);
                }
            }

            return true;
        });
    }
}
