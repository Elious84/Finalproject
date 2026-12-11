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
            // Change image_url from varchar(255) to TEXT to support base64 data
            $table->text('image_url')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_events', function (Blueprint $table) {
            // Revert back to varchar(255)
            $table->string('image_url', 255)->nullable()->change();
        });
    }
};
