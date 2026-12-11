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
        if (!Schema::hasTable('jeb_messages')) {
            Schema::create('jeb_messages', function (Blueprint $table) {
                $table->bigIncrements('id');
                // Match existing schema: smallint for user ids, nullable
                $table->smallInteger('user1_id')->nullable();
                $table->smallInteger('user2_id')->nullable();
                $table->text('last_message')->nullable();
                $table->timestamp('last_message_time')->nullable();
                $table->smallInteger('user1_unread_count')->default(0)->nullable();
                $table->smallInteger('user2_unread_count')->default(0)->nullable();
                // No created_at/updated_at in existing schema
                $table->index(['user1_id', 'user2_id']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jeb_messages');
    }
};


