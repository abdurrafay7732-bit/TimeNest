<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('attachments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('capsule_id')->constrained()->cascadeOnDelete();
            $t->string('original_name');
            $t->string('path');
            $t->string('mime_type', 100)->nullable();
            $t->unsignedBigInteger('size')->default(0);
            $t->string('kind', 20)->default('document');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attachments');
    }
};
