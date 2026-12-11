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
        if (!Schema::hasTable('jeb_message_contents')) {
            Schema::create('jeb_message_contents', function (Blueprint $table) {
                $table->bigIncrements('id');
                // Match thread id as bigint
                $table->unsignedBigInteger('direct_message_id');
                // Match existing schema: smallint for user ids
                $table->smallInteger('sender_id');
                $table->smallInteger('receiver_id');
                $table->text('content');
                // Some DBs may lack this; keep nullable to avoid errors
                $table->timestamp('created_at')->nullable();

                $table->index('direct_message_id');
                $table->index('sender_id');
                $table->index('receiver_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jeb_message_contents');
    }
};


