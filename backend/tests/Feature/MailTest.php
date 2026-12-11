<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Mail;
use Tests\TestCase;
use App\Mail\UserRegisteredMail;
use App\Mail\ResetPasswordMail;
use App\Models\JebUser;

class MailTest extends TestCase
{
    public function test_user_registered_mail_can_be_sent()
    {
        Mail::fake();

        $user = new JebUser([
            'id' => 1,
            'email' => 'test@example.com',
            'name' => 'Test User'
        ]);

        Mail::to($user->email)->send(new UserRegisteredMail($user));

        Mail::assertSent(UserRegisteredMail::class, function ($mail) use ($user) {
            return $mail->hasTo($user->email) && 
                   $mail->user->email === $user->email;
        });
    }

    public function test_reset_password_mail_can_be_sent()
    {
        Mail::fake();

        $email = 'test@example.com';
        $token = 'fake-token-123';

        Mail::to($email)->send(new ResetPasswordMail($token, $email));

        Mail::assertSent(ResetPasswordMail::class, function ($mail) use ($email, $token) {
            return $mail->hasTo($email) && 
                   $mail->token === $token &&
                   $mail->email === $email;
        });
    }

    public function test_user_registered_mail_has_correct_content()
    {
        $user = new JebUser([
            'id' => 1,
            'email' => 'test@example.com',
            'name' => 'Test User'
        ]);

        $mail = new UserRegisteredMail($user);
        
        $this->assertEquals('Bienvenue ! Votre compte a été créé avec succès', $mail->envelope()->subject);
        $this->assertEquals('emails.user-registered', $mail->content()->view);
    }

    public function test_reset_password_mail_has_correct_content()
    {
        $email = 'test@example.com';
        $token = 'fake-token-123';

        $mail = new ResetPasswordMail($token, $email);
        
        $this->assertEquals('Réinitialisation de votre mot de passe', $mail->envelope()->subject);
        $this->assertEquals('emails.reset-password', $mail->content()->view);
    }
}