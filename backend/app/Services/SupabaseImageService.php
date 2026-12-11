<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

class SupabaseImageService
{
    private ?string $supabaseUrl;
    private ?string $supabaseKey;
    private string $bucketName;
    private bool $isConfigured;

    public function __construct()
    {
        $this->supabaseUrl = config('services.supabase.url') ?? '';
        $this->supabaseKey = config('services.supabase.anon_key') ?? '';
        $this->bucketName = config('services.supabase.storage_bucket', 'images');
        $this->isConfigured = !empty($this->supabaseUrl) && !empty($this->supabaseKey);

        if (!$this->isConfigured) {
            Log::warning('SupabaseImageService: Supabase configuration not found. Image upload features will be disabled.');
        }
    }

    /**
     * Upload image to Supabase Storage
     */
    public function uploadImage(string $localPath, string $remotePath, string $contentType = 'image/png'): array
    {
        // Check if Supabase is configured
        if (empty($this->supabaseUrl) || empty($this->supabaseKey)) {
            return [
                'success' => false,
                'error' => 'Supabase not configured. Please set SUPABASE_URL and SUPABASE_ANON_KEY in your .env file.'
            ];
        }

        try {
            $imageContent = Storage::disk('public')->get($localPath);

            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->supabaseKey,
                'Content-Type' => $contentType,
                'x-upsert' => 'true'
            ])->put(
                $this->supabaseUrl . "/storage/v1/object/{$this->bucketName}/{$remotePath}",
                $imageContent
            );

            if ($response->successful()) {
                $publicUrl = $this->supabaseUrl . "/storage/v1/object/public/{$this->bucketName}/{$remotePath}";

                return [
                    'success' => true,
                    'url' => $publicUrl,
                    'path' => $remotePath,
                    'size' => strlen($imageContent)
                ];
            } else {
                Log::error('Failed to upload image to Supabase', [
                    'local_path' => $localPath,
                    'remote_path' => $remotePath,
                    'status' => $response->status(),
                    'response' => $response->body()
                ]);

                return [
                    'success' => false,
                    'error' => 'Failed to upload to Supabase: ' . $response->body()
                ];
            }
        } catch (\Exception $e) {
            Log::error('Exception uploading image to Supabase', [
                'local_path' => $localPath,
                'remote_path' => $remotePath,
                'error' => $e->getMessage()
            ]);

            return [
                'success' => false,
                'error' => $e->getMessage()
            ];
        }
    }

    /**
     * Upload all investor images and update database
     */
    public function uploadInvestorImages(): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('investors');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $investorId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($investorId)) {
                continue;
            }

            $remotePath = "investors/{$filename}";
            $uploadResult = $this->uploadImage($imagePath, $remotePath);

            if ($uploadResult['success']) {
                // Update database record
                $updated = DB::table('jeb_investors')
                    ->where('jeb_id', $investorId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $uploadResult['url'],
                        'updated_at' => now()
                    ]);

                if ($updated) {
                    $results['success']++;
                    Log::info("Uploaded investor image", ['id' => $investorId, 'url' => $uploadResult['url']]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "Failed to update database for investor {$investorId}";
                }
            } else {
                $results['failed']++;
                $results['errors'][] = "Failed to upload investor {$investorId}: " . $uploadResult['error'];
            }
        }

        return $results;
    }

    /**
     * Upload all news images and update database
     */
    public function uploadNewsImages(): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('news');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $newsId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($newsId)) {
                continue;
            }

            $remotePath = "news/{$filename}";
            $uploadResult = $this->uploadImage($imagePath, $remotePath);

            if ($uploadResult['success']) {
                // Update database record
                $updated = DB::table('jeb_news')
                    ->where('jeb_id', $newsId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $uploadResult['url'],
                        'updated_at' => now()
                    ]);

                if ($updated) {
                    $results['success']++;
                    Log::info("Uploaded news image", ['id' => $newsId, 'url' => $uploadResult['url']]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "Failed to update database for news {$newsId}";
                }
            } else {
                $results['failed']++;
                $results['errors'][] = "Failed to upload news {$newsId}: " . $uploadResult['error'];
            }
        }

        return $results;
    }

    /**
     * Upload all event images and update database
     */
    public function uploadEventImages(): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('events');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $eventId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($eventId)) {
                continue;
            }

            $remotePath = "events/{$filename}";
            $uploadResult = $this->uploadImage($imagePath, $remotePath);

            if ($uploadResult['success']) {
                // Update database record
                $updated = DB::table('jeb_events')
                    ->where('jeb_id', $eventId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $uploadResult['url'],
                        'updated_at' => now()
                    ]);

                if ($updated) {
                    $results['success']++;
                    Log::info("Uploaded event image", ['id' => $eventId, 'url' => $uploadResult['url']]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "Failed to update database for event {$eventId}";
                }
            } else {
                $results['failed']++;
                $results['errors'][] = "Failed to upload event {$eventId}: " . $uploadResult['error'];
            }
        }

        return $results;
    }

    /**
     * Upload all user images and update database
     */
    public function uploadUserImages(): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('users');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $userId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($userId)) {
                continue;
            }

            $remotePath = "users/{$filename}";
            $uploadResult = $this->uploadImage($imagePath, $remotePath);

            if ($uploadResult['success']) {
                // Update database record
                $updated = DB::table('jeb_users')
                    ->where('jeb_id', $userId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $uploadResult['url'],
                        'updated_at' => now()
                    ]);

                if ($updated) {
                    $results['success']++;
                    Log::info("Uploaded user image", ['id' => $userId, 'url' => $uploadResult['url']]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "Failed to update database for user {$userId}";
                }
            } else {
                $results['failed']++;
                $results['errors'][] = "Failed to upload user {$userId}: " . $uploadResult['error'];
            }
        }

        return $results;
    }

    /**
     * Upload all founder images and update database
     */
    public function uploadFounderImages(): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('founders');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            // Founder images are named like "1_1.png" (startup_id_founder_id)
            if (preg_match('/^(\d+)_(\d+)\./', $filename, $matches)) {
                $startupId = $matches[1];
                $founderId = $matches[2];

                $remotePath = "founders/{$filename}";
                $uploadResult = $this->uploadImage($imagePath, $remotePath);

                if ($uploadResult['success']) {
                    // Create or update a founder image record
                    // Since founders might not have their own table, we'll create one
                    DB::table('jeb_founder_images')->updateOrInsert(
                        [
                            'startup_id' => $startupId,
                            'founder_id' => $founderId
                        ],
                        [
                            'image_path' => $uploadResult['url'],
                            'has_image' => true,
                            'updated_at' => now(),
                            'created_at' => now()
                        ]
                    );

                    $results['success']++;
                    Log::info("Uploaded founder image", [
                        'startup_id' => $startupId,
                        'founder_id' => $founderId,
                        'url' => $uploadResult['url']
                    ]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "Failed to upload founder {$startupId}_{$founderId}: " . $uploadResult['error'];
                }
            }
        }

        return $results;
    }

    /**
     * Upload all images to Supabase
     */
    public function uploadAllImages(): array
    {
        $totalResults = [
            'investors' => ['success' => 0, 'failed' => 0, 'errors' => []],
            'news' => ['success' => 0, 'failed' => 0, 'errors' => []],
            'events' => ['success' => 0, 'failed' => 0, 'errors' => []],
            'users' => ['success' => 0, 'failed' => 0, 'errors' => []],
            'founders' => ['success' => 0, 'failed' => 0, 'errors' => []]
        ];

        Log::info('Starting upload of all images to Supabase');

        $totalResults['investors'] = $this->uploadInvestorImages();
        $totalResults['news'] = $this->uploadNewsImages();
        $totalResults['events'] = $this->uploadEventImages();
        $totalResults['users'] = $this->uploadUserImages();
        $totalResults['founders'] = $this->uploadFounderImages();

        Log::info('Completed upload of all images to Supabase', $totalResults);

        return $totalResults;
    }

    /**
     * Create founder images table if it doesn't exist
     */
    public function createFounderImagesTable(): void
    {
        DB::statement("
            CREATE TABLE IF NOT EXISTS jeb_founder_images (
                id SERIAL PRIMARY KEY,
                startup_id INTEGER NOT NULL,
                founder_id INTEGER NOT NULL,
                image_path VARCHAR(500),
                has_image BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(startup_id, founder_id)
            )
        ");

        DB::statement("
            CREATE INDEX IF NOT EXISTS idx_jeb_founder_images_startup_founder
            ON jeb_founder_images(startup_id, founder_id)
        ");
    }
}
