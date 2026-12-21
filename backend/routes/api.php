<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\ForgotPasswordController;
use App\Http\Controllers\Auth\ResetPasswordController;
use App\Http\Controllers\Api\JebImageController;
use App\Http\Controllers\Api\JebDataController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\JebMessageController;

// Handle CORS preflight requests
Route::options('{any}', function (Request $request) {
    $origin = $request->headers->get('Origin');
    $allowed = array_filter(array_map('trim', explode(',', env('FRONTEND_ORIGINS', 'http://localhost:5173,http://localhost:5174'))));
    $allowOrigin = in_array($origin, $allowed, true) ? $origin : ($allowed[0] ?? '*');

    return response('', 200)
        ->header('Access-Control-Allow-Origin', $allowOrigin)
        ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        ->header('Access-Control-Allow-Credentials', 'true');
})->where('any', '.*');

// Authentication routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Email verification routes
Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verifyFromUrl'])->name('verification.verify');
Route::post('/email/resend-verification', [EmailVerificationController::class, 'resendVerification']);

// Password reset routes
Route::post('/forgot-password', [ForgotPasswordController::class, 'sendResetLinkEmail']);
Route::post('/reset-password', [ResetPasswordController::class, 'reset']);
Route::get('/reset-password/{token}', function ($token) {
    return view('password-reset', ['token' => $token]);
})->name('password.reset');

// JEB API Data routes (public access)
Route::prefix('jeb')->group(function () {
    // Startups
    Route::get('/startups', [JebDataController::class, 'getStartups']);
    Route::get('/startups/{startupId}', [JebDataController::class, 'getStartup']);
    Route::get('/founders/{founderId}/startups', [JebDataController::class, 'getStartupsByFounder']);

    // Investors
    Route::get('/investors', [JebDataController::class, 'getInvestors']);
    Route::get('/investors/{investorId}', [JebDataController::class, 'getInvestor']);

    // Partners
    Route::get('/partners', [JebDataController::class, 'getPartners']);
    Route::get('/partners/{partnerId}', [JebDataController::class, 'getPartner']);

    // News
    Route::get('/news', [JebDataController::class, 'getNews']);
    Route::get('/news/{newsId}', [JebDataController::class, 'getNewsItem']);

    // Events
    Route::get('/events', [JebDataController::class, 'getEvents']);
    Route::get('/events/{eventId}', [JebDataController::class, 'getEvent']);

    // Users
    Route::get('/users', [JebDataController::class, 'getUsers']);
    Route::get('/users/{userId}', [JebDataController::class, 'getUser']);
    Route::get('/users/email/{email}', [JebDataController::class, 'getUserByEmail']);
});

// JEB API Image routes (public access)
Route::prefix('jeb/images')->group(function () {
    // Get images (stream directly)
    Route::get('/founders/{startupId}/{founderId}', [JebImageController::class, 'getFounderImage']);
    Route::get('/investors/{investorId}', [JebImageController::class, 'getInvestorImage']);
    Route::get('/news/{newsId}', [JebImageController::class, 'getNewsImage']);
    Route::get('/events/{eventId}', [JebImageController::class, 'getEventImage']);
    Route::get('/users/{userId}', [JebImageController::class, 'getUserImage']);
});

// Contact form
Route::post('/contact', [ContactController::class, 'sendContactMessage']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'getUser']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);
    Route::post('/user/avatar', [AuthController::class, 'uploadAvatar']);
    Route::delete('/user/avatar', [AuthController::class, 'deleteAvatar']);
    Route::put('/user/password', [AuthController::class, 'changePassword']);

    // Email verification routes (protected)
    Route::post('/email/verification-notification', [EmailVerificationController::class, 'sendVerificationEmail']);
    Route::post('/email/verify', [EmailVerificationController::class, 'verify']);

    Route::prefix('jeb')->group(function () {
        Route::middleware('can:write-startup')->group(function () {
            Route::post('/startups', [JebDataController::class, 'createStartup']);
            Route::put('/startups/{startupId}', [JebDataController::class, 'updateStartup']);
        });

        Route::middleware('can:manage-jeb')->group(function () {
            Route::delete('/startups/{startupId}', [JebDataController::class, 'deleteStartup']);
            Route::post('/news', [JebDataController::class, 'createNews']);
            Route::post('/news/{newsId}', [JebDataController::class, 'updateNews']);
            Route::delete('/news/{newsId}', [JebDataController::class, 'deleteNews']);
            Route::post('/events', [JebDataController::class, 'createEvent']);
            Route::post('/events/{eventId}', [JebDataController::class, 'updateEvent']);
            Route::delete('/events/{eventId}', [JebDataController::class, 'deleteEvent']);
            Route::post('/users/{userId}', [JebDataController::class, 'updateUser']);

            Route::prefix('images/download')->group(function () {
                Route::post('/founders/{startupId}/{founderId}', [JebImageController::class, 'downloadFounderImage']);
                Route::post('/investors/{investorId}', [JebImageController::class, 'downloadInvestorImage']);
                Route::post('/news/{newsId}', [JebImageController::class, 'downloadNewsImage']);
                Route::post('/events/{eventId}', [JebImageController::class, 'downloadEventImage']);
                Route::post('/users/{userId}', [JebImageController::class, 'downloadUserImage']);
            });
        });

        Route::get('/direct-messages', [JebMessageController::class, 'index']);
        Route::post('/direct-messages', [JebMessageController::class, 'store']);
        Route::get('/direct-messages/{directMessageId}/messages', [JebMessageController::class, 'getMessages']);
        Route::post('/direct-messages/{directMessageId}/messages', [JebMessageController::class, 'sendMessage']);
        Route::post('/direct-messages/{directMessageId}/read', [JebMessageController::class, 'markAsRead']);
    });

    // Debug route to check user data
    Route::get('/debug/user', function (Request $request) {
        $user = $request->user();
        return response()->json([
            'user_data' => $user->toArray(),
            'firstname' => $user->firstname,
            'name' => $user->name,
        ]);
    });
});

// Fallback route for SPA
Route::fallback(function () {
    return response()->json(['message' => 'Route not found'], 404);
});
