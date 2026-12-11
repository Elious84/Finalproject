<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JebMessage extends Model
{
    protected $table = 'jeb_messages';

    protected $fillable = [
        'user1_id',
        'user2_id',
        'last_message',
        'last_message_time',
        'user1_unread_count',
        'user2_unread_count',
    ];

    protected $casts = [
        'last_message_time' => 'datetime',
        'user1_unread_count' => 'integer',
        'user2_unread_count' => 'integer',
    ];

    public $timestamps = false;

    public function messageContents(): HasMany
    {
        return $this->hasMany(JebMessageContent::class, 'direct_message_id');
    }

    public function user1(): BelongsTo
    {
        return $this->belongsTo(JebUser::class, 'user1_id');
    }

    public function user2(): BelongsTo
    {
        return $this->belongsTo(JebUser::class, 'user2_id');
    }

    public function latestMessage()
    {
        return $this->messageContents()->latest('created_at')->first();
    }

    public function getUnreadCountForUser($userId)
    {
        if ($this->user1_id == $userId) {
            return $this->user1_unread_count;
        } elseif ($this->user2_id == $userId) {
            return $this->user2_unread_count;
        }
        return 0;
    }

    public function getOtherUser($currentUserId)
    {
        if ($this->user1_id == $currentUserId) {
            return $this->user2;
        } elseif ($this->user2_id == $currentUserId) {
            return $this->user1;
        }
        return null;
    }
}
