<?php

namespace Tests\Feature;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\DatabaseTestCase;

class AccountTest extends DatabaseTestCase
{
    public function test_profile_changes_are_scoped_to_the_current_account(): void
    {
        $owner = $this->user();
        $other = $this->user('investor');
        Sanctum::actingAs($owner);
        $this->putJson('/api/user/profile', ['email' => $other->email])
            ->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->putJson('/api/user/profile', ['id' => $other->id, 'role' => 'admin', 'name' => 'Lina'])
            ->assertOk()->assertJsonPath('data.user.name', 'Lina');
        $this->assertSame('Lina', $owner->fresh()->name);
        $this->assertSame('founder', $owner->fresh()->role);
        $this->assertSame($other->name, $other->fresh()->name);
    }

    public function test_only_the_current_password_can_authorize_a_change(): void
    {
        $owner = $this->user('investor', ['password' => 'previous-pass']);
        Sanctum::actingAs($owner);
        $payload = ['new_password' => 'changed-pass', 'new_password_confirmation' => 'changed-pass'];
        $this->putJson('/api/user/password', ['current_password' => 'wrong'] + $payload)->assertBadRequest();
        $this->assertTrue(Hash::check('previous-pass', $owner->fresh()->password));
        $this->putJson('/api/user/password', ['current_password' => 'previous-pass'] + $payload)->assertOk();
        $this->assertTrue(Hash::check('changed-pass', $owner->fresh()->password));
    }

    public function test_avatar_validation_upload_and_removal(): void
    {
        $owner = $this->user();
        Sanctum::actingAs($owner);
        $this->post('/api/user/avatar', ['avatar' => UploadedFile::fake()->create('note.txt')])
            ->assertUnprocessable();
        $image = UploadedFile::fake()->image('profile.png', 8, 8);
        $expected = 'data:image/png;base64,'.base64_encode($image->get());
        $this->post('/api/user/avatar', ['avatar' => $image])
            ->assertOk()->assertJsonPath('data.image_url', $expected);
        $this->assertSame($expected, $owner->fresh()->image_url);
        $this->deleteJson('/api/user/avatar')->assertOk();
        $this->assertFalse($owner->fresh()->has_image);
        $this->assertNull($owner->fresh()->image_url);
    }
}
