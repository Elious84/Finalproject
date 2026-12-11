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
            $table->string('firstname')->nullable()->after('name');
            $table->text('bio')->nullable()->after('email');
            $table->string('location')->nullable()->after('phone');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_users', function (Blueprint $table) {
            $table->dropColumn(['firstname', 'bio', 'location']);
        });
    }
};
