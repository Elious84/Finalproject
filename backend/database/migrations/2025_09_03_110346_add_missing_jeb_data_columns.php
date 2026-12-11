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
        // Add missing columns to jeb_startups table
        Schema::table('jeb_startups', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_startups', 'website')) {
                $table->string('website', 500)->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'founders_data')) {
                $table->json('founders_data')->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_startups', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Add missing columns to jeb_investors table (ensure image columns exist)
        Schema::table('jeb_investors', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_investors', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_investors', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Add missing columns to jeb_partners table
        Schema::table('jeb_partners', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_partners', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_partners', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Add missing columns to jeb_news table (ensure all fields exist)
        Schema::table('jeb_news', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_news', 'content')) {
                $table->text('content')->nullable();
            }
            if (!Schema::hasColumn('jeb_news', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_news', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Add missing columns to jeb_events table
        Schema::table('jeb_events', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_events', 'dates')) {
                $table->string('dates', 500)->nullable(); // Store date strings as they come from API
            }
            if (!Schema::hasColumn('jeb_events', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_events', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });

        // Add missing columns to jeb_users table (ensure all fields exist)
        Schema::table('jeb_users', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_users', 'has_image')) {
                $table->boolean('has_image')->default(false);
            }
            if (!Schema::hasColumn('jeb_users', 'image_path')) {
                $table->string('image_path', 500)->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove added columns (reverse order)
        Schema::table('jeb_users', function (Blueprint $table) {
            $table->dropColumn(['has_image', 'image_path']);
        });

        Schema::table('jeb_events', function (Blueprint $table) {
            $table->dropColumn(['dates', 'has_image', 'image_path']);
        });

        Schema::table('jeb_news', function (Blueprint $table) {
            $table->dropColumn(['content', 'has_image', 'image_path']);
        });

        Schema::table('jeb_partners', function (Blueprint $table) {
            $table->dropColumn(['has_image', 'image_path']);
        });

        Schema::table('jeb_investors', function (Blueprint $table) {
            $table->dropColumn(['has_image', 'image_path']);
        });

        Schema::table('jeb_startups', function (Blueprint $table) {
            $table->dropColumn(['website', 'founders_data', 'has_image', 'image_path']);
        });
    }
};
