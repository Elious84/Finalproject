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
        // Add detailed columns to jeb_startups table from individual startup API
        Schema::table('jeb_startups', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_startups', 'description')) {
                $table->text('description')->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'social_media_url')) {
                $table->string('social_media_url', 500)->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'project_status')) {
                $table->string('project_status')->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'needs')) {
                $table->string('needs')->nullable();
            }
            if (!Schema::hasColumn('jeb_startups', 'created_at_jeb')) {
                $table->date('created_at_jeb')->nullable();
            }
        });

        // Add detailed columns to jeb_news table
        Schema::table('jeb_news', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_news', 'author')) {
                $table->string('author')->nullable();
            }
            if (!Schema::hasColumn('jeb_news', 'summary')) {
                $table->text('summary')->nullable();
            }
        });

        // Add detailed columns to jeb_events table
        Schema::table('jeb_events', function (Blueprint $table) {
            if (!Schema::hasColumn('jeb_events', 'organizer')) {
                $table->string('organizer')->nullable();
            }
            if (!Schema::hasColumn('jeb_events', 'website_url')) {
                $table->string('website_url', 500)->nullable();
            }
            if (!Schema::hasColumn('jeb_events', 'registration_url')) {
                $table->string('registration_url', 500)->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jeb_events', function (Blueprint $table) {
            $table->dropColumn(['organizer', 'website_url', 'registration_url']);
        });

        Schema::table('jeb_news', function (Blueprint $table) {
            $table->dropColumn(['author', 'summary']);
        });

        Schema::table('jeb_startups', function (Blueprint $table) {
            $table->dropColumn(['description', 'social_media_url', 'project_status', 'needs', 'created_at_jeb']);
        });
    }
};
