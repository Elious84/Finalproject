<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebSyncLog extends Model
{
    use HasFactory;

    protected $table = 'jeb_sync_logs';

    protected $fillable = [
        'entity_type',
        'status',
        'started_at',
        'completed_at',
        'records_fetched',
        'records_created',
        'records_updated',
        'records_failed',
        'error_message',
        'sync_details',
    ];

    protected $casts = [
        'sync_details' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'records_fetched' => 'integer',
        'records_created' => 'integer',
        'records_updated' => 'integer',
        'records_failed' => 'integer',
    ];
}
