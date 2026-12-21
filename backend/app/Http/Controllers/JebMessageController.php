<?php

namespace App\Http\Controllers;

use App\Models\JebMessage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;

class JebMessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = Auth::id();

        $threads = DB::table('jeb_messages')
            ->where('user1_id', $userId)
            ->orWhere('user2_id', $userId)
            ->orderByDesc('last_message_time')
            ->get();

        $result = [];
        foreach ($threads as $t) {
            $directMessageId = $t->id;

            $last = DB::table('jeb_message_contents')
                ->where('direct_message_id', $directMessageId)
                ->orderByDesc('created_at')
                ->first();

            // Get the other user's information
            $otherUserId = ($t->user1_id == $userId) ? $t->user2_id : $t->user1_id;
            $otherUser = DB::table('jeb_users')
                ->select('id', 'firstname', 'name', 'email', 'role', 'has_image', 'image_path', 'image_url')
                ->where('id', $otherUserId)
                ->first();

            $user2Data = null;
            if ($otherUser) {
                // Debug logging to see what data we have from database
                \Log::info('JebMessageController - User data from database:', [
                    'id' => $otherUser->id,
                    'firstname' => $otherUser->firstname ?? 'null',
                    'name' => $otherUser->name ?? 'null',
                    'has_image' => $otherUser->has_image ?? 'null',
                    'image_path' => $otherUser->image_path ?? 'null',
                    'image_url' => $otherUser->image_url ?? 'null',
                    'image_url_length' => $otherUser->image_url ? strlen($otherUser->image_url) : 0
                ]);

                // Combine firstname and name for display
                $displayName = trim(($otherUser->firstname ?? '') . ' ' . ($otherUser->name ?? ''));
                if (empty($displayName)) {
                    $displayName = $otherUser->email ?? "User {$otherUserId}";
                }

                $user2Data = [
                    'id' => (int) $otherUser->id,
                    'name' => $otherUser->name ?? '', // Keep lastname separate
                    'firstname' => $otherUser->firstname ?? '',
                    'email' => $otherUser->email ?? null,
                    'role' => $otherUser->role ?? 'user',
                    'has_image' => (bool) ($otherUser->has_image ?? false),
                    'image_path' => $otherUser->image_path ?? null,
                    'image_url' => $otherUser->image_url ?? null, // Add base64 image data
                ];
            }

            $result[] = [
                'id' => $directMessageId,
                'user1_id' => (int) $t->user1_id,
                'user2_id' => (int) $t->user2_id,
                'user2' => $user2Data,
                'last_message' => $last ? [
                    'id' => (int) $last->id,
                    'content' => $last->content,
                    'sender_id' => (int) $last->sender_id,
                    'created_at' => $last->created_at,
                ] : ($t->last_message_time ? [
                    'id' => null,
                    'content' => $t->last_message,
                    'sender_id' => null,
                    'created_at' => $t->last_message_time,
                ] : null),
                'unread_count' => (int) ($t->user1_id == $userId ? $t->user1_unread_count : $t->user2_unread_count),
                'created_at' => $t->created_at ?? null,
                'updated_at' => $t->last_message_time ?? null,
            ];
        }

        return response()->json($result);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'user_id' => 'required|integer',
            'initial_message' => 'nullable|string',
        ]);

        $currentUserId = Auth::id();
        $otherUserId = (int) $request->input('user_id');

        // Ensure deterministic ordering user1<user2 or keep current user as user1
        $user1 = $currentUserId;
        $user2 = $otherUserId;

        // Reuse existing thread if any
        $existing = DB::table('jeb_messages')
            ->where(function ($q) use ($user1, $user2) {
                $q->where('user1_id', $user1)->where('user2_id', $user2);
            })
            ->orWhere(function ($q) use ($user1, $user2) {
                $q->where('user1_id', $user2)->where('user2_id', $user1);
            })
            ->first();

        if ($existing) {
            return response()->json([
                'id' => (int) $existing->id,
                'user1_id' => (int) $existing->user1_id,
                'user2_id' => (int) $existing->user2_id,
                'last_message' => $existing->last_message ? [
                    'id' => null,
                    'content' => $existing->last_message,
                    'sender_id' => null,
                    'created_at' => $existing->last_message_time,
                ] : null,
                'unread_count' => 0,
                'created_at' => $existing->created_at ?? null,
                'updated_at' => $existing->last_message_time ?? null,
            ]);
        }

        $now = now();
        $threadInsert = [
            'user1_id' => $user1,
            'user2_id' => $user2,
            'last_message' => null,
            'last_message_time' => null,
            'user1_unread_count' => 0,
            'user2_unread_count' => 0,
        ];
        if (Schema::hasColumn('jeb_messages', 'created_at')) {
            $threadInsert['created_at'] = $now;
        }
        if (Schema::hasColumn('jeb_messages', 'updated_at')) {
            $threadInsert['updated_at'] = $now;
        }
        $id = DB::table('jeb_messages')->insertGetId($threadInsert);

        if ($request->filled('initial_message')) {
            $this->sendMessage(new Request([
                'content' => $request->input('initial_message'),
            ]), $id);
        }

        return response()->json([
            'id' => $id,
            'user1_id' => $user1,
            'user2_id' => $user2,
            'last_message' => null,
            'unread_count' => 0,
            'created_at' => Schema::hasColumn('jeb_messages', 'created_at') ? $now : null,
            'updated_at' => Schema::hasColumn('jeb_messages', 'updated_at') ? $now : null,
        ], 201);
    }

    private function participantThread(int $directMessageId): JebMessage
    {
        $thread = JebMessage::find($directMessageId);
        abort_if(!$thread, 404, 'Thread not found');
        Gate::authorize('access-thread', $thread);

        return $thread;
    }

    public function getMessages(int $directMessageId): JsonResponse
    {
        $this->participantThread($directMessageId);
        $query = DB::table('jeb_message_contents')
            ->where('direct_message_id', $directMessageId);

        // Order by created_at if present, otherwise fallback to id
        if (Schema::hasColumn('jeb_message_contents', 'created_at')) {
            $query->orderBy('created_at');
        } else {
            $query->orderBy('id');
        }

        $messages = $query->get()
            ->map(function ($m) {
                return [
                    'id' => (int) $m->id,
                    'direct_message_id' => (int) $m->direct_message_id,
                    'sender_id' => (int) $m->sender_id,
                    'receiver_id' => (int) $m->receiver_id,
                    'content' => $m->content,
                    'created_at' => $m->created_at ?? null,
                ];
            });

        return response()->json($messages);
    }

    public function sendMessage(Request $request, int $directMessageId): JsonResponse
    {
        $thread = $this->participantThread($directMessageId);
        $request->validate([
            'content' => 'required|string',
        ]);

        $senderId = Auth::id();
        $receiverId = ($thread->user1_id == $senderId) ? (int) $thread->user2_id : (int) $thread->user1_id;

        $now = now();
        $insert = [
            'direct_message_id' => $directMessageId,
            'sender_id' => $senderId,
            'receiver_id' => $receiverId,
            'content' => $request->input('content'),
        ];
        if (Schema::hasColumn('jeb_message_contents', 'created_at')) {
            $insert['created_at'] = $now;
        }
        $messageId = DB::table('jeb_message_contents')->insertGetId($insert);

        // Update thread last message and unread counters
        $updates = [
            'last_message' => $request->input('content'),
            'last_message_time' => $now,
        ];
        if (Schema::hasColumn('jeb_messages', 'updated_at')) {
            $updates['updated_at'] = $now;
        }

        if ($receiverId == $thread->user1_id) {
            $updates['user1_unread_count'] = DB::raw('user1_unread_count + 1');
        } else {
            $updates['user2_unread_count'] = DB::raw('user2_unread_count + 1');
        }

        DB::table('jeb_messages')->where('id', $directMessageId)->update($updates);

        return response()->json([
            'id' => $messageId,
            'direct_message_id' => $directMessageId,
            'sender_id' => $senderId,
            'receiver_id' => $receiverId,
            'content' => $request->input('content'),
            'created_at' => $now,
        ], 201);
    }

    public function markAsRead(int $directMessageId): JsonResponse
    {
        $userId = Auth::id();
        $thread = $this->participantThread($directMessageId);

        if ($thread->user1_id == $userId) {
            DB::table('jeb_messages')->where('id', $directMessageId)->update(['user1_unread_count' => 0]);
        } elseif ($thread->user2_id == $userId) {
            DB::table('jeb_messages')->where('id', $directMessageId)->update(['user2_unread_count' => 0]);
        }

        return response()->json(['status' => 'ok']);
    }
}


