<?php

namespace App\Console\Commands;

use App\Services\CapsuleUnlocker;
use Illuminate\Console\Command;

class UnlockCapsules extends Command
{
    protected $signature = 'timenest:unlock';

    protected $description = 'Unlock capsules whose unlock time has arrived and email recipients';

    public function handle(CapsuleUnlocker $unlocker): int
    {
        $n = $unlocker->unlockDue();
        $this->info("Unlocked {$n} capsule(s).");

        return self::SUCCESS;
    }
}
