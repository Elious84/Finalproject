<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class ForgotPasswordController extends Controller
{
    public function sendResetLinkEmail(Request $request): JsonResponse
    {
        $request->validate([
            'email' => 'required|email'
        ]);

        $response = Password::broker()->sendResetLink(
            $request->only('email')
        );

        if ($response == Password::RESET_LINK_SENT) {
            return response()->json([
                'success' => true,
                'message' => '📧 Password reset email sent!',
                'details' => 'An email with a reset link has been sent to your email address. Please check your inbox (and spam folder) to continue.',
                'instructions' => [
                    '1. Check your email inbox',
                    '2. Click on the link in the email',
                    '3. Enter your new password',
                    '4. Login with your new credentials'
                ],
                'email' => $request->email
            ]);
        }

        throw ValidationException::withMessages([
            'email' => [trans($response)]
        ]);
    }
}