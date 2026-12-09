<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('delivery_records', function (Blueprint $t) {
            $t->id();
            $t->foreignId('capsule_id')->constrained()->cascadeOnDelete();
            $t->foreignId('recipient_id')->constrained()->cascadeOnDelete();
            $t->string('status', 20)->default('pending')->index();
            $t->dateTime('sent_at')->nullable();
            $t->text('error')->nullable();
            $t->timestamps();
            // One delivery record (and so one email) per capsule + recipient.
            $t->unique(['capsule_id', 'recipient_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('delivery_records');
    }
};
