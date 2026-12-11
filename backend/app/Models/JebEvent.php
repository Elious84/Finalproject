<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebEvent extends Model
{
    use HasFactory;

    protected $table = 'jeb_events';

    protected $fillable = [
        'jeb_id',
        'name',
        'description',
        'event_date',
        'location',
        'event_type',
        'target_audience',
        'has_image',
        'image_path',
        'image_url',
        'raw_data',
        'last_synced_at',
    ];

    protected $casts = [
        'raw_data' => 'array',
        'last_synced_at' => 'datetime',
        'event_date' => 'datetime',
        'has_image' => 'boolean',
    ];
}
