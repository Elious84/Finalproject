<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\Client\Response;

class JebApiService
{
    private string $baseUrl = 'https://api.jeb-incubator.com';
    private ?string $groupToken;

    public function __construct()
    {
        $this->groupToken = config('services.jeb.group_token') ?? '';
    }

    /**
     * Make authenticated request to JEB API
     */
    private function makeRequest(string $endpoint): Response
    {
        // Check if JEB API is configured
        if (empty($this->groupToken)) {
            throw new \Exception('JEB API not configured. Please set JEB_INCUBATOR_GROUP_TOKEN in your .env file.');
        }

        try {
            return Http::withHeaders([
                'X-Group-Authorization' => $this->groupToken,
                'Accept' => 'application/json',
            ])->get($this->baseUrl . $endpoint);
        } catch (\Exception $e) {
            Log::error('JEB API request failed', [
                'endpoint' => $endpoint,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * Get founder image by startup ID and founder ID
     */
    public function getFounderImage(int $startupId, int $founderId): ?array
    {
        $response = $this->makeRequest("/startups/{$startupId}/founders/{$founderId}/image");

        if ($response->successful()) {
            return [
                'content' => $response->body(),
                'content_type' => $response->header('Content-Type'),
                'size' => strlen($response->body())
            ];
        }

        Log::warning('Failed to fetch founder image', [
            'startup_id' => $startupId,
            'founder_id' => $founderId,
            'status' => $response->status()
        ]);

        return null;
    }

    /**
     * Get investor image by investor ID
     */
    public function getInvestorImage(int $investorId): ?array
    {
        $response = $this->makeRequest("/investors/{$investorId}/image");

        if ($response->successful()) {
            return [
                'content' => $response->body(),
                'content_type' => $response->header('Content-Type'),
                'size' => strlen($response->body())
            ];
        }

        Log::warning('Failed to fetch investor image', [
            'investor_id' => $investorId,
            'status' => $response->status()
        ]);

        return null;
    }

    /**
     * Get news image by news ID
     */
    public function getNewsImage(int $newsId): ?array
    {
        $response = $this->makeRequest("/news/{$newsId}/image");

        if ($response->successful()) {
            return [
                'content' => $response->body(),
                'content_type' => $response->header('Content-Type'),
                'size' => strlen($response->body())
            ];
        }

        Log::warning('Failed to fetch news image', [
            'news_id' => $newsId,
            'status' => $response->status()
        ]);

        return null;
    }

    /**
     * Get event image by event ID
     */
    public function getEventImage(int $eventId): ?array
    {
        $response = $this->makeRequest("/events/{$eventId}/image");

        if ($response->successful()) {
            return [
                'content' => $response->body(),
                'content_type' => $response->header('Content-Type'),
                'size' => strlen($response->body())
            ];
        }

        Log::warning('Failed to fetch event image', [
            'event_id' => $eventId,
            'status' => $response->status()
        ]);

        return null;
    }

    /**
     * Get user image by user ID
     */
    public function getUserImage(int $userId): ?array
    {
        $response = $this->makeRequest("/users/{$userId}/image");

        if ($response->successful()) {
            return [
                'content' => $response->body(),
                'content_type' => $response->header('Content-Type'),
                'size' => strlen($response->body())
            ];
        }

        Log::warning('Failed to fetch user image', [
            'user_id' => $userId,
            'status' => $response->status()
        ]);

        return null;
    }

    /**
     * Get all startups data
     */
    public function getStartups(): ?array
    {
        $response = $this->makeRequest('/startups');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch startups', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get startup by ID
     */
    public function getStartup(int $startupId): ?array
    {
        $response = $this->makeRequest("/startups/{$startupId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch startup', [
            'startup_id' => $startupId,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get all investors data
     */
    public function getInvestors(): ?array
    {
        $response = $this->makeRequest('/investors');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch investors', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get investor by ID
     */
    public function getInvestor(int $investorId): ?array
    {
        $response = $this->makeRequest("/investors/{$investorId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch investor', [
            'investor_id' => $investorId,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get all news data
     */
    public function getNews(): ?array
    {
        $response = $this->makeRequest('/news');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch news', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get news item by ID
     */
    public function getNewsItem(int $newsId): ?array
    {
        $response = $this->makeRequest("/news/{$newsId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch news item', [
            'news_id' => $newsId,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get all events data
     */
    public function getEvents(): ?array
    {
        $response = $this->makeRequest('/events');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch events', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get event by ID
     */
    public function getEvent(int $eventId): ?array
    {
        $response = $this->makeRequest("/events/{$eventId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch event', [
            'event_id' => $eventId,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get all users data
     */
    public function getUsers(): ?array
    {
        $response = $this->makeRequest('/users');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch users', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get user by ID
     */
    public function getUser(int $userId): ?array
    {
        $response = $this->makeRequest("/users/{$userId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch user', [
            'user_id' => $userId,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get user by email
     */
    public function getUserByEmail(string $email): ?array
    {
        $response = $this->makeRequest("/users/email/{$email}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch user by email', [
            'email' => $email,
            'status' => $response->status()
        ]);
        return null;
    }

    /**
     * Get all partners data
     */
    public function getPartners(): ?array
    {
        $response = $this->makeRequest('/partners');

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch partners', ['status' => $response->status()]);
        return null;
    }

    /**
     * Get partner by ID
     */
    public function getPartner(int $partnerId): ?array
    {
        $response = $this->makeRequest("/partners/{$partnerId}");

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('Failed to fetch partner', [
            'partner_id' => $partnerId,
            'status' => $response->status()
        ]);
        return null;
    }
}
