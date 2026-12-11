<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;

class CustomResetPasswordNotification extends ResetPassword
{
    use Queueable;

    /**
     * Build the mail representation of the notification.
     */
    public function toMail($notifiable): MailMessage
    {
        $url = url(route('password.reset', ['token' => $this->token], false));

        return (new MailMessage)
            ->subject('Password Reset - JEB Incubator')
            ->view('emails.reset-password', [
                'user' => $notifiable,
                'resetUrl' => $url,
                'token' => $this->token,
            ]);
    }
}