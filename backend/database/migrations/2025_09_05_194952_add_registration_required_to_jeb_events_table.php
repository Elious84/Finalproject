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
        Schema::table('jeb_events', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_events', 'registration_required')) {
                $table->boolean('registration_required')->default(false)->after('max_participants');
            }
            if (!Schema::hasColumn('jeb_events', 'contact_email')) {
                $table->string('contact_email')->nullable()->after('registration_required');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_events', function (Blueprint $table) {
            $table->dropColumn(['registration_required', 'contact_email']);
        });
    }
};
