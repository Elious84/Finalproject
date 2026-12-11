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
        // Fix typo: rename received_id to receiver_id if column exists
        if (Schema::hasColumn('jeb_message_contents', 'received_id')) {
            Schema::table('jeb_message_contents', function (Blueprint $table) {
                $table->renameColumn('received_id', 'receiver_id');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to the typo for rollback
        if (Schema::hasColumn('jeb_message_contents', 'receiver_id')) {
            Schema::table('jeb_message_contents', function (Blueprint $table) {
                $table->renameColumn('receiver_id', 'received_id');
            });
        }
    }
};
