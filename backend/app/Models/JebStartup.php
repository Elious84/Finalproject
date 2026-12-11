<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebStartup extends Model
{
    use HasFactory;

    protected $table = 'jeb_startups';

    protected $fillable = [
        'jeb_id',
        'name',
        'legal_status',
        'address',
        'email',
        'phone',
        'sector',
        'maturity',
        'website',
        'description',
        'social_media_url',
        'project_status',
        'needs',
        'founders_data',
        'has_image',
        'image_path',
        'image_url',
        'raw_data',
        'last_synced_at',
    ];

    protected $casts = [
        'founders_data' => 'array',
        'raw_data' => 'array',
        'last_synced_at' => 'datetime',
        'has_image' => 'boolean',
    ];
}
