<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JebMessageContent extends Model
{
    protected $table = 'jeb_message_contents';

    protected $fillable = [
        'direct_message_id',
        'sender_id',
        'receiver_id',
        'content',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'direct_message_id' => 'integer',
        'sender_id' => 'integer',
        'receiver_id' => 'integer',
    ];

    const UPDATED_AT = null;

    /**
     * Get the direct message thread this content belongs to
     */
    public function directMessage(): BelongsTo
    {
        return $this->belongsTo(JebMessage::class, 'direct_message_id');
    }

    /**
     * Get the sender of this message
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(JebUser::class, 'sender_id');
    }

    /**
     * Get the receiver of this message
     */
    public function receiver(): BelongsTo
    {
        return $this->belongsTo(JebUser::class, 'receiver_id');
    }

    /**
     * Scope to get messages for a specific thread
     */
    public function scopeForThread($query, $directMessageId)
    {
        return $query->where('direct_message_id', $directMessageId);
    }

    /**
     * Scope to get messages ordered by creation date
     */
    public function scopeOrderedByDate($query)
    {
        return $query->orderBy('created_at', 'asc');
    }
}
