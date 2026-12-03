<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('withdrawals', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->string('method')->default('mpesa');
            $table->string('status')->default('pending');
            $table->string('phone', 10);
            $table->string('reference')->nullable()->unique();
            $table->timestamps();
        });
    }
    public function down(): void
    {
        Schema::dropIfExists('withdrawals');
    }
};
