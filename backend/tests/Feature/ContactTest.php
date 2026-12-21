<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactTest extends TestCase
{
    public function test_contact_form_validates_the_message_before_sending_both_emails(): void
    {
        $form = ['name' => 'Marc', 'email' => 'marc@example.test'];
        $outbox = Mail::mailer('array')->getSymfonyTransport();
        $this->postJson('/api/contact', $form)->assertUnprocessable()->assertJsonValidationErrors('message');
        $this->assertCount(0, $outbox->messages());
        $this->postJson('/api/contact', $form + ['message' => 'When is the demo?'])->assertOk();
        $letters = $outbox->messages();
        $this->assertCount(2, $letters);
        $team = $letters[0]->getOriginalMessage();
        $this->assertSame(config('mail.from.address'), $team->getTo()[0]->getAddress());
        $this->assertSame($form['email'], $team->getReplyTo()[0]->getAddress());
        $this->assertSame($form['email'], $letters[1]->getOriginalMessage()->getTo()[0]->getAddress());
    }
}
