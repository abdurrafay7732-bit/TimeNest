<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('capsules', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('type', 20);
            $t->string('category', 40);
            $t->string('title', 150);
            $t->text('description')->nullable();
            $t->longText('content');
            $t->string('status', 20)->default('draft');
            $t->dateTime('unlock_at')->nullable();
            $t->dateTime('locked_at')->nullable();
            $t->dateTime('unlocked_at')->nullable();
            $t->timestamps();
            $t->index(['user_id', 'status']);
            $t->index(['status', 'unlock_at']);
            $t->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('capsules');
    }
};
