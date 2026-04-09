<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE hints MODIFY COLUMN status ENUM('pending', 'in_review', 'ruckfrage', 'resolved', 'rejected') DEFAULT 'pending'");
        DB::statement("ALTER TABLE hint_status_logs MODIFY COLUMN old_status ENUM('pending', 'in_review', 'ruckfrage', 'resolved', 'rejected') NULL");
        DB::statement("ALTER TABLE hint_status_logs MODIFY COLUMN new_status ENUM('pending', 'in_review', 'ruckfrage', 'resolved', 'rejected')");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE hints MODIFY COLUMN status ENUM('pending', 'in_review', 'resolved', 'rejected') DEFAULT 'pending'");
        DB::statement("ALTER TABLE hint_status_logs MODIFY COLUMN old_status ENUM('pending', 'in_review', 'resolved', 'rejected') NULL");
        DB::statement("ALTER TABLE hint_status_logs MODIFY COLUMN new_status ENUM('pending', 'in_review', 'resolved', 'rejected')");
    }
};
