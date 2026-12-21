<?php

namespace Tests\Feature;

use App\Models\JebUser;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Tests\DatabaseTestCase;

class AuthenticationFlowTest extends DatabaseTestCase
{
    public function test_registration_email_verification_login_and_logout_with_a_real_token(): void
    {
        $credentials = ['email' => 'lina@example.test', 'password' => 'first-pass'];
        $this->postJson('/api/register', $credentials + [
            'name' => 'Lina',
            'role' => 'founder',
            'password_confirmation' => $credentials['password'],
        ])->assertCreated();

        $user = JebUser::where('email', $credentials['email'])->sole();
        $this->assertFalse($user->hasVerifiedEmail());
        $this->postJson('/api/login', $credentials)
            ->assertUnprocessable()
            ->assertJsonPath('action_required', 'email_verification')
            ->assertJsonMissingPath('data.token');

        $url = $this->mailLink($user->email, '/api/email/verify/');
        $this->getJson($url)->assertOk();
        $this->assertTrue($user->fresh()->hasVerifiedEmail());

        $token = $this->postJson('/api/login', $credentials)
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id)
            ->json('data.token');
        $this->assertNotEmpty($token);
        $this->withToken($token)->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.user.email', $user->email)
            ->assertJsonMissingPath('data.user.password');

        $this->postJson('/api/logout')->assertOk();
        // Laravel reuses the resolved user across requests made in one test.
        Auth::forgetGuards();
        $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
    }

    public function test_a_wrong_password_does_not_issue_a_token(): void
    {
        $user = $this->user('founder', ['password' => 'correct-password']);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong-password'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email')
            ->assertJsonMissingPath('data.token');

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_password_reset_link_can_be_used_once_and_changes_login_credentials(): void
    {
        $user = $this->user('investor', ['password' => 'old-password']);
        $this->postJson('/api/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertJsonPath('success', true);

        $url = $this->mailLink($user->email, '/api/reset-password/');
        $token = basename(parse_url($url, PHP_URL_PATH));
        $this->get($url)->assertOk()->assertSee($token);
        $input = [
            'email' => $user->email,
            'token' => $token,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ];
        $this->postJson('/api/reset-password', $input)->assertOk();
        $this->postJson('/api/reset-password', $input)->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'old-password'])->assertUnprocessable();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'new-password'])
            ->assertOk()
            ->assertJsonPath('data.user.id', $user->id);
    }

    // Use the link in the rendered notification, with delivery confined to memory.
    private function mailLink(string $recipient, string $path): string
    {
        $message = Mail::mailer('array')->getSymfonyTransport()->messages()->sole()->getOriginalMessage();
        $this->assertSame($recipient, $message->getTo()[0]->getAddress());
        $pattern = '~href="([^"]*'.preg_quote($path, '~').'[^"]*)"~';
        $this->assertSame(1, preg_match($pattern, $message->getHtmlBody(), $matches));

        return html_entity_decode($matches[1]);
    }
}
