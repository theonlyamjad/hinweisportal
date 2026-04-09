<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('hints', function (Blueprint $table) {
            $table->string('company')->nullable()->after('title');
            $table->date('incident_date')->nullable()->after('company');
            $table->string('location')->nullable()->after('incident_date');
            $table->text('involved_persons')->nullable()->after('location');
        });
    }

    public function down(): void
    {
        Schema::table('hints', function (Blueprint $table) {
            $table->dropColumn(['company', 'incident_date', 'location', 'involved_persons']);
        });
    }
};
