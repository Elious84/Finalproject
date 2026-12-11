<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\JebApiService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class JebImageController extends Controller
{
    private JebApiService $jebApiService;

    public function __construct(JebApiService $jebApiService)
    {
        $this->jebApiService = $jebApiService;
    }

    /**
     * Get founder image
     */
    public function getFounderImage(int $startupId, int $founderId)
    {
        try {
            $imageData = $this->jebApiService->getFounderImage($startupId, $founderId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            return response($imageData['content'])
                ->header('Content-Type', $imageData['content_type'] ?? 'image/jpeg')
                ->header('Content-Length', $imageData['size']);

        } catch (\Exception $e) {
            Log::error('Error retrieving founder image', [
                'startup_id' => $startupId,
                'founder_id' => $founderId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get investor image
     */
    public function getInvestorImage(int $investorId)
    {
        try {
            $imageData = $this->jebApiService->getInvestorImage($investorId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            return response($imageData['content'])
                ->header('Content-Type', $imageData['content_type'] ?? 'image/jpeg')
                ->header('Content-Length', $imageData['size']);

        } catch (\Exception $e) {
            Log::error('Error retrieving investor image', [
                'investor_id' => $investorId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get news image
     */
    public function getNewsImage(int $newsId)
    {
        try {
            $imageData = $this->jebApiService->getNewsImage($newsId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            return response($imageData['content'])
                ->header('Content-Type', $imageData['content_type'] ?? 'image/jpeg')
                ->header('Content-Length', $imageData['size']);

        } catch (\Exception $e) {
            Log::error('Error retrieving news image', [
                'news_id' => $newsId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get event image
     */
    public function getEventImage(int $eventId)
    {
        try {
            $imageData = $this->jebApiService->getEventImage($eventId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            return response($imageData['content'])
                ->header('Content-Type', $imageData['content_type'] ?? 'image/jpeg')
                ->header('Content-Length', $imageData['size']);

        } catch (\Exception $e) {
            Log::error('Error retrieving event image', [
                'event_id' => $eventId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Get user image
     */
    public function getUserImage(int $userId)
    {
        try {
            $imageData = $this->jebApiService->getUserImage($userId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            return response($imageData['content'])
                ->header('Content-Type', $imageData['content_type'] ?? 'image/jpeg')
                ->header('Content-Length', $imageData['size']);

        } catch (\Exception $e) {
            Log::error('Error retrieving user image', [
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Download and save founder image to storage
     */
    public function downloadFounderImage(int $startupId, int $founderId)
    {
        try {
            $imageData = $this->jebApiService->getFounderImage($startupId, $founderId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            // Determine file extension from content type
            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "founders/{$startupId}_{$founderId}.{$extension}";

            // Save to storage
            Storage::disk('public')->put($filename, $imageData['content']);

            return response()->json([
                'message' => 'Image downloaded successfully',
                'filename' => $filename,
                'url' => Storage::disk('public')->url($filename),
                'size' => $imageData['size']
            ]);

        } catch (\Exception $e) {
            Log::error('Error downloading founder image', [
                'startup_id' => $startupId,
                'founder_id' => $founderId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Download and save investor image to storage
     */
    public function downloadInvestorImage(int $investorId)
    {
        try {
            $imageData = $this->jebApiService->getInvestorImage($investorId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            // Determine file extension from content type
            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "investors/{$investorId}.{$extension}";

            // Save to storage
            Storage::disk('public')->put($filename, $imageData['content']);

            return response()->json([
                'message' => 'Image downloaded successfully',
                'filename' => $filename,
                'url' => Storage::disk('public')->url($filename),
                'size' => $imageData['size']
            ]);

        } catch (\Exception $e) {
            Log::error('Error downloading investor image', [
                'investor_id' => $investorId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Download and save news image to storage
     */
    public function downloadNewsImage(int $newsId)
    {
        try {
            $imageData = $this->jebApiService->getNewsImage($newsId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            // Determine file extension from content type
            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "news/{$newsId}.{$extension}";

            // Save to storage
            Storage::disk('public')->put($filename, $imageData['content']);

            return response()->json([
                'message' => 'Image downloaded successfully',
                'filename' => $filename,
                'url' => Storage::disk('public')->url($filename),
                'size' => $imageData['size']
            ]);

        } catch (\Exception $e) {
            Log::error('Error downloading news image', [
                'news_id' => $newsId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Download and save event image to storage
     */
    public function downloadEventImage(int $eventId)
    {
        try {
            $imageData = $this->jebApiService->getEventImage($eventId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            // Determine file extension from content type
            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "events/{$eventId}.{$extension}";

            // Save to storage
            Storage::disk('public')->put($filename, $imageData['content']);

            return response()->json([
                'message' => 'Image downloaded successfully',
                'filename' => $filename,
                'url' => Storage::disk('public')->url($filename),
                'size' => $imageData['size']
            ]);

        } catch (\Exception $e) {
            Log::error('Error downloading event image', [
                'event_id' => $eventId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Download and save user image to storage
     */
    public function downloadUserImage(int $userId)
    {
        try {
            $imageData = $this->jebApiService->getUserImage($userId);

            if (!$imageData) {
                return response()->json([
                    'error' => 'Image not found or unable to retrieve'
                ], 404);
            }

            // Determine file extension from content type
            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "users/{$userId}.{$extension}";

            // Save to storage
            Storage::disk('public')->put($filename, $imageData['content']);

            return response()->json([
                'message' => 'Image downloaded successfully',
                'filename' => $filename,
                'url' => Storage::disk('public')->url($filename),
                'size' => $imageData['size']
            ]);

        } catch (\Exception $e) {
            Log::error('Error downloading user image', [
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'error' => 'Internal server error'
            ], 500);
        }
    }

    /**
     * Helper method to get file extension from content type
     */
    private function getExtensionFromContentType(?string $contentType): string
    {
        if (!$contentType) {
            return 'jpg';
        }

        return match ($contentType) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/gif' => 'gif',
            'image/webp' => 'webp',
            'image/svg+xml' => 'svg',
            default => 'jpg'
        };
    }
}
