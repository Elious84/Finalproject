<?php

namespace Tests\Feature;

use App\Models\JebUser;
use App\Notifications\CustomVerifyEmailNotification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\DatabaseTestCase;

class RegistrationInputTest extends DatabaseTestCase
{
    private const VALID = [
        'name' => 'Lina',
        'email' => 'lina@example.test',
        'role' => 'founder',
        'password' => 'password',
        'password_confirmation' => 'password',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
    }

    public static function validInputs(): iterable
    {
        yield 'role founder' => ['role', 'founder'];
        yield 'role investor' => ['role', 'investor'];
        yield 'password 8' => ['password', '12345678'];
        yield 'password 9' => ['password', '123456789'];
        yield 'name 254' => ['name', str_repeat('a', 254)];
        yield 'name 255' => ['name', str_repeat('a', 255)];
        yield 'valid new email' => ['email', 'lina+new@example.test'];
    }

    #[DataProvider('validInputs')]
    public function test_accepted_values_create_the_expected_account(string $field, string $value): void
    {
        $input = [$field => $value] + self::VALID;
        $input['password_confirmation'] = $input['password'];

        $this->postJson('/api/register', $input)
            ->assertCreated()
            ->assertJsonPath('data.user.role', $input['role'])
            ->assertJsonMissingPath('data.user.password');

        $user = JebUser::where('email', $input['email'])->sole();
        $this->assertSame($input['name'], $user->name);
        $this->assertNotNull($user->{$input['role'].'_id'});
        $this->assertTrue(Hash::check($input['password'], $user->password));
        Notification::assertSentTo($user, CustomVerifyEmailNotification::class);
    }

    public static function invalidInputs(): iterable
    {
        yield 'password 7' => ['password', ['password' => '1234567', 'password_confirmation' => '1234567']];
        yield 'confirmation differs' => ['password', ['password_confirmation' => 'different']];
        yield 'name 256' => ['name', ['name' => str_repeat('a', 256)]];
        yield 'empty name' => ['name', ['name' => '']];
        yield 'missing @' => ['email', ['email' => 'lina.example.test']];
    }

    #[DataProvider('invalidInputs')]
    public function test_invalid_values_do_not_create_an_account(string $field, array $changes): void
    {
        $this->assertRejected($field, $changes + self::VALID);
    }

    public static function invalidRoles(): iterable
    {
        yield 'admin' => ['admin'];
        yield 'empty role' => [''];
        yield 'xyz' => ['xyz'];
    }

    #[DataProvider('invalidRoles')]
    public function test_only_founders_and_investors_can_self_register(string $role): void
    {
        $this->assertRejected('role', ['role' => $role] + self::VALID);
    }

    private function assertRejected(string $field, array $input): void
    {
        $this->postJson('/api/register', $input)
            ->assertUnprocessable()
            ->assertJsonValidationErrors($field);

        $this->assertDatabaseMissing('jeb_users', ['email' => $input['email']]);
        Notification::assertNothingSent();
    }

    public function test_an_existing_password_blocks_a_second_registration(): void
    {
        $existing = $this->user('founder', ['email' => self::VALID['email']]);

        $this->postJson('/api/register', self::VALID)
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');

        $this->assertSame($existing->password, $existing->fresh()->password);
        $this->assertSame(1, JebUser::where('email', $existing->email)->count());
        Notification::assertNothingSent();
    }

    public function test_an_imported_admin_cannot_be_claimed_through_public_registration(): void
    {
        $admin = $this->user('admin', ['email' => self::VALID['email'], 'password' => null]);

        $this->postJson('/api/register', self::VALID)->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->assertNull($admin->fresh()->password);
        $this->assertSame(0, $admin->tokens()->count());
        Notification::assertNothingSent();
    }

    public function test_an_imported_account_without_a_password_is_completed_in_place(): void
    {
        $existing = $this->user('founder', [
            'email' => self::VALID['email'],
            'password' => null,
            'email_verified_at' => null,
            'founder_id' => null,
        ]);

        $this->postJson('/api/register', self::VALID)
            ->assertCreated()
            ->assertJsonPath('data.user.id', $existing->id);

        $user = JebUser::where('email', $existing->email)->sole();
        $this->assertNotNull($user->founder_id);
        $this->assertTrue(Hash::check(self::VALID['password'], $user->password));
        Notification::assertSentTo($user, CustomVerifyEmailNotification::class);
    }
}
