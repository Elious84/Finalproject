<?php

namespace Tests\Feature;

use App\Models\JebMessage;
use App\Models\JebUser;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Group;
use Tests\DatabaseTestCase;

#[Group('security')]
class MessagePrivacyTest extends DatabaseTestCase
{
    private const BASE = '/api/jeb/direct-messages';

    private JebUser $investor;
    private JebUser $founder;
    private JebMessage $thread;

    protected function setUp(): void
    {
        parent::setUp();

        $this->investor = $this->user('investor');
        $this->founder = $this->user('founder');
        $this->thread = JebMessage::create([
            'user1_id' => $this->investor->id,
            'user2_id' => $this->founder->id,
            'last_message' => 'Private question',
            'last_message_time' => now(),
            'user2_unread_count' => 1,
        ]);
        $this->thread->messageContents()->create([
            'sender_id' => $this->investor->id,
            'receiver_id' => $this->founder->id,
            'content' => 'Private question',
        ]);
    }

    public function test_guest_cannot_read_inbox_or_messages(): void
    {
        $this->getJson(self::BASE)->assertUnauthorized();
        $this->getJson(self::BASE."/{$this->thread->id}/messages")->assertUnauthorized();
    }

    public function test_participant_can_read_and_reply_with_separate_unread_counters(): void
    {
        $url = self::BASE."/{$this->thread->id}";
        Sanctum::actingAs($this->founder);
        $this->getJson(self::BASE)->assertOk()->assertJsonPath('0.unread_count', 1);
        $this->getJson("$url/messages")->assertOk()->assertJsonCount(1)
            ->assertJsonPath('0.content', 'Private question');
        $this->postJson("$url/read")->assertOk();
        $this->assertSame(0, $this->thread->refresh()->user2_unread_count);

        $this->postJson("$url/messages", ['content' => 'Reply'])->assertCreated()
            ->assertJsonPath('receiver_id', $this->investor->id)
            ->assertJsonPath('sender_id', $this->founder->id);
        $this->assertDatabaseHas('jeb_messages', [
            'id' => $this->thread->id, 'last_message' => 'Reply',
            'user1_unread_count' => 1, 'user2_unread_count' => 0,
        ]);
        Sanctum::actingAs($this->investor);
        $this->getJson("$url/messages")->assertOk()->assertJsonCount(2)
            ->assertJsonFragment(['content' => 'Reply']);
    }

    public function test_only_the_same_pair_can_reuse_a_thread_or_see_its_preview(): void
    {
        Sanctum::actingAs($this->founder);
        $this->postJson(self::BASE, ['user_id' => $this->investor->id])->assertOk()
            ->assertJsonPath('id', $this->thread->id);

        $other = $this->user('investor');
        Sanctum::actingAs($other);
        $this->getJson(self::BASE)->assertOk()->assertExactJson([]);
        $id = $this->postJson(self::BASE, ['user_id' => $this->founder->id])->assertCreated()
            ->assertJsonPath('user1_id', $other->id)->assertJsonPath('last_message', null)->json('id');
        $this->assertNotSame($this->thread->id, $id);
        $this->getJson(self::BASE)->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $id)
            ->assertJsonPath('0.last_message', null);
        $this->getJson(self::BASE."/$id/messages")->assertOk()->assertExactJson([]);
    }

    public static function threadActions(): iterable
    {
        yield 'read history' => ['GET', 'messages', []];
        yield 'send message' => ['POST', 'messages', ['content' => 'Unrelated message']];
        yield 'mark as read' => ['POST', 'read', []];
    }

    #[DataProvider('threadActions')]
    public function test_non_participant_cannot_access_or_modify_a_thread(string $method, string $action, array $payload): void
    {
        Sanctum::actingAs($this->user('investor'));
        $thread = $this->thread->refresh();
        $before = $thread->getAttributes();
        $response = $this->json($method, self::BASE."/{$thread->id}/$action", $payload);

        // Report a leak or mutation even if the HTTP status is already wrong.
        $this->assertSame([
            'status' => 403, 'private content returned' => false, 'thread changed' => false, 'messages' => 1,
        ], [
            'status' => $response->status(),
            'private content returned' => str_contains($response->getContent(), 'Private question'),
            'thread changed' => $before !== $thread->refresh()->getAttributes(),
            'messages' => $thread->messageContents()->count(),
        ]);
    }

    public function test_unknown_thread_is_distinct_from_an_empty_conversation(): void
    {
        Sanctum::actingAs($this->founder);
        $missing = $this->thread->id + 1;
        $this->getJson(self::BASE."/$missing/messages")->assertNotFound();
    }

    public function test_writes_to_an_unknown_thread_return_not_found(): void
    {
        Sanctum::actingAs($this->founder);
        $missing = $this->thread->id + 1;
        $this->postJson(self::BASE."/$missing/messages", ['content' => 'Reply'])->assertNotFound();
        $this->postJson(self::BASE."/$missing/read")->assertNotFound();
        $this->assertDatabaseMissing('jeb_message_contents', ['direct_message_id' => $missing]);
    }
}
