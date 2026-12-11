<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JebInvestor extends Model
{
    use HasFactory;

    protected $table = 'jeb_investors';

    protected $fillable = [
        'jeb_id',
        'name',
        'legal_status',
        'address',
        'email',
        'phone',
        'created_at_jeb',
        'description',
        'investor_type',
        'investment_focus',
        'has_image',
        'image_path',
        'image_url',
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
