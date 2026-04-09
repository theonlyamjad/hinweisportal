<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('hint_status_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hint_id')->constrained()->cascadeOnDelete();
            $table->foreignId('changed_by')->constrained('users')->cascadeOnDelete();
            $table->enum('old_status', ['pending', 'in_review', 'resolved', 'rejected'])->nullable();
            $table->enum('new_status', ['pending', 'in_review', 'resolved', 'rejected']);
            $table->text('note')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hint_status_logs');
    }
};
