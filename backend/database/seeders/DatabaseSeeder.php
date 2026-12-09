<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\AppealRequest;
use App\Models\Capsule;
use App\Models\DeliveryRecord;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create(['name' => 'TimeNest Admin', 'email' => 'admin@timenest.test', 'password' => 'Admin@12345', 'role' => 'admin']);
        $demo = User::create(['name' => 'Demo User', 'email' => 'demo@timenest.test', 'password' => 'Demo@12345', 'bio' => 'Collecting moments for my future self.']);
        $friend = User::create(['name' => 'Friend User', 'email' => 'friend@timenest.test', 'password' => 'Friend@12345']);
        $others = User::factory()->count(6)->create();

        // Demo capsule that unlocks in ~2 minutes, so the scheduler can be seen working.
        $this->make($demo, 'personal', 'letter', 'Unlocks in two minutes', 'locked', now()->addMinutes(2));
        $this->make($demo, 'personal', 'dream', fake()->sentence(3), 'locked', now()->addMonths(6));
        $this->make($demo, 'personal', 'goal', 'My goals for next year', 'locked', now()->addYear());
        $this->make($demo, 'personal', 'prediction', 'Predictions for 2030', 'locked', now()->addYears(3));
        $this->make($demo, 'milestone', 'graduation', 'Graduation Day letter', 'locked', now()->addMonths(10));
        $this->make($demo, 'milestone', 'birthday_21', 'To me on my 21st birthday', 'locked', now()->addMonths(18));
        $this->make($demo, 'milestone', 'anniversary', 'Our first anniversary', 'locked', now()->addDays(40));
        $this->make($demo, 'personal', 'memory', 'A summer I never want to forget', 'unlocked', now()->subDays(10));
        $this->make($demo, 'personal', 'letter', 'Draft: thoughts for later', 'draft', now()->addMonths(2));
        $msg = $this->make($demo, 'message', 'letter', 'Open this when you move out', 'locked', now()->addMonths(8), $friend);
        $sent = $this->make($demo, 'message', 'memory', 'Remember our road trip?', 'unlocked', now()->subDays(3), $friend);
        DeliveryRecord::create(['capsule_id' => $sent->id, 'recipient_id' => $sent->recipients->first()->id, 'status' => 'sent', 'sent_at' => now()->subDays(3)]);

        $this->make($friend, 'milestone', 'career', 'First promotion', 'locked', now()->addMonths(5));
        foreach ($others as $u) {
            $this->make($u, fake()->randomElement(['personal', 'milestone']), fake()->randomElement(['goal', 'dream', 'career']), fake()->sentence(4), 'locked', now()->addDays(rand(5, 400)));
        }

        AppealRequest::create([
            'capsule_id' => $msg->id, 'user_id' => $demo->id, 'requested_unlock_at' => now()->addMonths(9),
            'reason' => 'I picked the wrong month by accident and want to move it one month later.',
        ]);
        ActivityLog::record($demo->id, 'seed.created', 'Demo data created');
    }

    private function make(User $owner, string $type, string $category, string $title, string $status, $unlock, ?User $recipient = null): Capsule
    {
        $c = Capsule::create([
            'user_id' => $owner->id, 'type' => $type, 'category' => $category, 'title' => $title,
            'description' => fake()->sentence(8), 'content' => implode("\n\n", fake()->paragraphs(3)),
            'status' => $status, 'unlock_at' => $unlock,
            'locked_at' => $status === 'draft' ? null : now()->subDays(1),
            'unlocked_at' => $status === 'unlocked' ? $unlock : null,
        ]);
        $r = $recipient ?? $owner;
        $c->recipients()->create(['name' => $r->name, 'email' => $r->email]);

        return $c->load('recipients');
    }
}
