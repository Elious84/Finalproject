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
        Schema::table('jeb_users', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_users', 'avatar_base64')) {
                $table->longText('avatar_base64')->nullable()->after('location');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_users', function (Blueprint $table) {
            $table->dropColumn('avatar_base64');
        });
    }
};
