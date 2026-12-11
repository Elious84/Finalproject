<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebPartner extends Model
{
    use HasFactory;

    protected $table = 'jeb_partners';

    protected $fillable = [
        'jeb_id',
        'name',
        'legal_status',
        'address',
        'email',
        'phone',
        'has_image',
        'image_url',
        'created_at_jeb',
        'description',
        'partnership_type',
        'raw_data',
        'last_synced_at',
    ];

    protected $casts = [
        'raw_data' => 'array',
        'last_synced_at' => 'datetime',
        'created_at_jeb' => 'datetime',
        'has_image' => 'boolean',
    ];
}
