<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use App\Models\JebUser;

class TestEmailCommand extends Command
{
    protected $signature = 'email:test {type} {email}';
    protected $description = 'Test new styled email templates (types: welcome, reset, verification, contact)';

    public function handle()
    {
        $type = $this->argument('type');
        $email = $this->argument('email');

        $this->info("Test du template email '{$type}' vers {$email}");
        $this->info('Configuration email:');
        $this->info('- MAIL_MAILER: ' . config('mail.default'));
        $this->info('- MAIL_HOST: ' . config('mail.mailers.smtp.host'));
        $this->info('');

        switch ($type) {
            case 'welcome':
                $this->testWelcomeEmail($email);
                break;
            case 'reset':
                $this->testResetPasswordEmail($email);
                break;
            case 'verification':
                $this->testVerificationEmail($email);
                break;
            case 'contact':
                $this->testContactEmail($email);
                break;
            default:
                $this->error("Type d'email inconnu: {$type}");
                $this->info("Types disponibles: welcome, reset, verification, contact");
                return 1;
        }

        $this->info("✅ Email '{$type}' envoyé avec succès!");
        return 0;
    }

    private function testWelcomeEmail($email)
    {
        $user = JebUser::where('email', $email)->first() ?? new JebUser([
            'name' => 'Test',
            'firstname' => 'User',
            'email' => $email,
            'role' => 'entrepreneur'
        ]);

        $loginUrl = 'http://localhost:3000/login';
        
        Mail::send('emails.user-registered', [
            'user' => $user,
            'loginUrl' => $loginUrl
        ], function ($message) use ($email) {
            $message->to($email)
                    ->subject('🎉 Welcome to JEB Incubator!');
        });
    }

    private function testResetPasswordEmail($email)
    {
        $user = JebUser::where('email', $email)->first() ?? new JebUser([
            'name' => 'Test',
            'firstname' => 'User',
            'email' => $email
        ]);

        $token = 'test-token-' . uniqid();
        $resetUrl = 'http://localhost:8000/reset-password?token=' . $token;
        
        Mail::send('emails.reset-password', [
            'user' => $user,
            'resetUrl' => $resetUrl,
            'token' => $token
        ], function ($message) use ($email) {
            $message->to($email)
                    ->subject('Password Reset - JEB Incubator');
        });
    }

    private function testVerificationEmail($email)
    {
        $user = JebUser::where('email', $email)->first() ?? new JebUser([
            'name' => 'Test',
            'firstname' => 'User',
            'email' => $email
        ]);

        $url = 'http://localhost:8000/verify-email?token=' . uniqid();
        
        Mail::send('emails.email-verification', [
            'user' => $user,
            'url' => $url
        ], function ($message) use ($email) {
            $message->to($email)
                    ->subject('Verify your email address - JEB Incubator');
        });
    }

    private function testContactEmail($email)
    {
        $contactData = [
            'name' => 'John Doe',
            'email' => $email,
            'userMessage' => 'This is a test contact message from the JEB Incubator contact form. I am interested in learning more about your startup incubator program.',
            'sent_at' => now()->format('F j, Y \a\t g:i A')
        ];

        // Send both emails like in the real system
        Mail::send('emails.contact-message', $contactData, function ($message) use ($contactData) {
            $message->to(config('mail.from.address', 'jebincubator.contact@gmail.com'))
                    ->replyTo($contactData['email'], $contactData['name'])
                    ->subject('Test Contact Message from ' . $contactData['name']);
        });

        Mail::send('emails.contact-confirmation', $contactData, function ($message) use ($contactData) {
            $message->to($contactData['email'], $contactData['name'])
                    ->subject('Thank you for contacting JEB Incubator - Test');
        });
    }
}