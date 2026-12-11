<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebNews extends Model
{
    use HasFactory;

    protected $table = 'jeb_news';

    protected $fillable = [
        'jeb_id',
        'title',
        'content',
        'news_date',
        'location',
        'category',
        'startup_id',
        'has_image',
        'image_path',
        'image_url',
        'raw_data',
        'last_synced_at',
    ];

    protected $casts = [
        'raw_data' => 'array',
        'last_synced_at' => 'datetime',
        'news_date' => 'date',
        'has_image' => 'boolean',
    ];
}
