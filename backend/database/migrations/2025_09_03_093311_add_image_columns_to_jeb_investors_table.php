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
        // Add image columns to jeb_investors table (only if they don't exist)
        Schema::table('jeb_investors', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_investors', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_investors', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Create jeb_founder_images table if it doesn't exist
        if (!Schema::hasTable('jeb_founder_images')) {
            Schema::create('jeb_founder_images', function (Blueprint $table) {
                $table->id();
                $table->integer('startup_id');
                $table->integer('founder_id');
                $table->string('image_path', 500)->nullable();
                $table->boolean('has_image')->default(false);
                $table->timestamps();

                $table->unique(['startup_id', 'founder_id']);
                $table->index(['startup_id', 'founder_id'], 'idx_founder_images_startup_founder');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_investors', function (Blueprint $table) {
            $table->dropColumn(['has_image', 'image_path']);
        });

        Schema::dropIfExists('jeb_founder_images');
    }
};
