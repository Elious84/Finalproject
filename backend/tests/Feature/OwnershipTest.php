<?php

namespace Tests\Feature;

use App\Models\JebMessage;
use App\Models\JebStartup;
use App\Models\JebUser;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Group;
use Tests\DatabaseTestCase;

#[Group('security')]
class OwnershipTest extends DatabaseTestCase
{
    private const URL = '/api/jeb/startups';
    private const PROFILE = [
        'name' => 'Loop', 'email' => 'loop@example.test', 'sector' => 'Energy', 'maturity' => 'Seed',
    ];

    private function entry(JebUser $user): array
    {
        return ['userId' => $user->id, 'name' => $user->name, 'email' => $user->email];
    }

    public function test_founder_cannot_publish_for_another_account_in_either_format(): void
    {
        $owner = $this->user();
        $other = $this->user();
        Sanctum::actingAs($owner);

        foreach ([
            ['user_id' => $other->id],
            ['founders' => [$this->entry($other)]],
            ['founders' => [$this->entry($owner), $this->entry($other)]],
        ] as $assignment) {
            $this->postJson(self::URL, self::PROFILE + $assignment)->assertForbidden();
        }
        $this->assertDatabaseCount('jeb_startups', 0);
    }

    public function test_account_identity_is_resolved_on_the_server(): void
    {
        $owner = $this->user();
        Sanctum::actingAs($owner);
        $this->postJson(self::URL, self::PROFILE + [
            'founders' => [['userId' => $owner->id, 'name' => 'Someone else', 'email' => 'other@example.test']],
        ])->assertCreated()->assertJsonPath('data.founders.0.name', $owner->name)
            ->assertJsonPath('data.founders.0.email', $owner->email);
    }

    public function test_admin_must_provide_a_single_unambiguous_format_with_existing_accounts(): void
    {
        Sanctum::actingAs($this->user('admin'));
        $owner = $this->user();
        $entry = $this->entry($owner);
        foreach ([
            [],
            ['user_id' => $owner->id, 'founders' => [$entry]],
            ['founders' => [$entry, $entry]],
            ['founders' => [$entry, ['userId' => $owner->id + 1] + $entry]],
        ] as $assignment) {
            $this->postJson(self::URL, self::PROFILE + $assignment)->assertUnprocessable();
        }
        $this->assertDatabaseCount('jeb_startups', 0);
    }

    public function test_admin_can_assign_cofounders_and_a_put_cannot_transfer_ownership(): void
    {
        Sanctum::actingAs($this->user('admin'));
        $first = $this->user();
        $second = $this->user();
        $other = $this->user();
        $id = $this->postJson(self::URL, self::PROFILE + [
            'founders' => [$this->entry($first), $this->entry($second)],
        ])->assertCreated()->json('data.jeb_id');

        Sanctum::actingAs($second);
        $this->putJson(self::URL."/$id", ['name' => 'Renamed', 'user_id' => $other->id])->assertOk();
        Sanctum::actingAs($other);
        $this->putJson(self::URL."/$id", ['name' => 'Rejected', 'founders' => [$this->entry($other)]])->assertForbidden();
        $this->getJson(self::URL."/$id")->assertJsonPath('name', 'Renamed')
            ->assertJsonPath('founders.0.id', $first->id)->assertJsonPath('founders.1.id', $second->id);
    }

    public function test_similar_ids_and_external_jeb_ids_do_not_identify_a_local_owner(): void
    {
        $founder = $this->user();
        Sanctum::actingAs($founder);
        JebStartup::create(['jeb_id' => 1, 'name' => 'Similar', 'founders_data' => [['id' => $founder->id * 10]]]);
        JebStartup::create([
            'jeb_id' => 2, 'name' => 'External', 'founders_data' => [['id' => $founder->id]], 'raw_data' => ['id' => 2],
        ]);
        $this->getJson(self::URL.'/1')->assertOk()->assertJsonPath('imported', false)->assertJsonMissingPath('raw_data');
        $this->getJson(self::URL.'/2')->assertOk()->assertJsonPath('imported', true)->assertJsonMissingPath('raw_data');
        $catalog = $this->getJson(self::URL)->assertOk()->assertJsonMissingPath('data.0.raw_data')
            ->json('data');
        $imports = array_column($catalog, 'imported', 'jeb_id');
        $this->assertFalse($imports[1]);
        $this->assertTrue($imports[2]);
        $this->getJson("/api/jeb/founders/{$founder->id}/startups")->assertOk()->assertExactJson([]);
        $this->putJson(self::URL.'/1', ['name' => 'Rejected'])->assertForbidden();
        $this->putJson(self::URL.'/2', ['name' => 'Rejected'])->assertForbidden();
        $this->assertDatabaseMissing('jeb_startups', ['name' => 'Rejected']);
    }

    public function test_admin_has_no_override_for_other_users_private_messages(): void
    {
        $thread = JebMessage::create(['user1_id' => $this->user()->id, 'user2_id' => $this->user('investor')->id]);
        Sanctum::actingAs($this->user('admin'));
        $url = "/api/jeb/direct-messages/{$thread->id}";
        $this->getJson("$url/messages")->assertForbidden();
        $this->postJson("$url/messages", ['content' => 'Reply'])->assertForbidden();
        $this->postJson("$url/read")->assertForbidden();
        $this->assertDatabaseCount('jeb_message_contents', 0);
    }
}
