<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class ContactController extends Controller
{
    public function sendContactMessage(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|email|max:255',
                'message' => 'required|string|max:5000'
            ]);

            $contactData = [
                'name' => $request->name,
                'email' => $request->email,
                'userMessage' => $request->message,
                'sent_at' => now()->format('F j, Y \a\t g:i A')
            ];

            // Send email to JEB team
            Mail::send('emails.contact-message', $contactData, function ($message) use ($contactData) {
                $message->to(config('mail.from.address', 'jebincubator.contact@gmail.com'))
                        ->replyTo($contactData['email'], $contactData['name'])
                        ->subject('New Contact Message from ' . $contactData['name']);
            });

            // Send confirmation email to user
            Mail::send('emails.contact-confirmation', $contactData, function ($message) use ($contactData) {
                $message->to($contactData['email'], $contactData['name'])
                        ->subject('Thank you for contacting JEB Incubator');
            });

            return response()->json([
                'success' => true,
                'message' => '✅ Message sent successfully!',
                'details' => 'Thank you for reaching out to us. We have received your message and will get back to you within 24 hours.',
                'timestamp' => now()->toISOString()
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send message',
                'error' => 'Please try again later or contact us directly at jebincubator.contact@gmail.com'
            ], 500);
        }
    }
}