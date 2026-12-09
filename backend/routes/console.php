<?php

use Illuminate\Support\Facades\Schedule;

// Unlocks capsules whose time has arrived and sends notification emails.
Schedule::command('timenest:unlock')->everyMinute()->withoutOverlapping();
