<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class SyncImagesToDatabase extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:sync-images-to-db {type? : Type of images to sync (all, investors, news, events, users, founders)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Sync downloaded JEB images to database records with local URLs';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $type = $this->argument('type') ?? 'all';
        $baseUrl = config('app.url');

        $this->info("Syncing images to database for type: {$type}");
        $this->info("Base URL: {$baseUrl}");

        switch ($type) {
            case 'all':
                $this->syncAllImages($baseUrl);
                break;
            case 'investors':
                $this->syncInvestorImages($baseUrl);
                break;
            case 'news':
                $this->syncNewsImages($baseUrl);
                break;
            case 'events':
                $this->syncEventImages($baseUrl);
                break;
            case 'users':
                $this->syncUserImages($baseUrl);
                break;
            case 'founders':
                $this->syncFounderImages($baseUrl);
                break;
            default:
                $this->error("Invalid type: {$type}. Available types: all, investors, news, events, users, founders");
                return 1;
        }

        $this->info('Database sync completed!');
        return 0;
    }

    private function syncAllImages(string $baseUrl)
    {
        $this->info('Syncing all images to database...');

        $results = [
            'investors' => $this->syncInvestorImages($baseUrl, false),
            'news' => $this->syncNewsImages($baseUrl, false),
            'events' => $this->syncEventImages($baseUrl, false),
            'users' => $this->syncUserImages($baseUrl, false),
            'founders' => $this->syncFounderImages($baseUrl, false)
        ];

        $this->displayResults($results);
    }

    private function syncInvestorImages(string $baseUrl, bool $showResults = true): array
    {
        $this->info('Syncing investor images...');

        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('investors');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $investorId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($investorId)) {
                continue;
            }

            $imageUrl = "{$baseUrl}/storage/{$imagePath}";

            try {
                $updated = DB::table('jeb_investors')
                    ->where('jeb_id', $investorId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $imageUrl,
                        'updated_at' => now()
                    ]);

                if ($updated > 0) {
                    $results['success']++;
                    Log::info("Synced investor image", ['id' => $investorId, 'url' => $imageUrl]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "No investor found with JEB ID {$investorId}";
                }
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = "Failed to update investor {$investorId}: " . $e->getMessage();
            }
        }

        if ($showResults) {
            $this->displaySingleResult('Investors', $results);
        }

        return $results;
    }

    private function syncNewsImages(string $baseUrl, bool $showResults = true): array
    {
        $this->info('Syncing news images...');

        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('news');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $newsId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($newsId)) {
                continue;
            }

            $imageUrl = "{$baseUrl}/storage/{$imagePath}";

            try {
                $updated = DB::table('jeb_news')
                    ->where('jeb_id', $newsId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $imageUrl,
                        'updated_at' => now()
                    ]);

                if ($updated > 0) {
                    $results['success']++;
                    Log::info("Synced news image", ['id' => $newsId, 'url' => $imageUrl]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "No news found with JEB ID {$newsId}";
                }
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = "Failed to update news {$newsId}: " . $e->getMessage();
            }
        }

        if ($showResults) {
            $this->displaySingleResult('News', $results);
        }

        return $results;
    }

    private function syncEventImages(string $baseUrl, bool $showResults = true): array
    {
        $this->info('Syncing event images...');

        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('events');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $eventId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($eventId)) {
                continue;
            }

            $imageUrl = "{$baseUrl}/storage/{$imagePath}";

            try {
                $updated = DB::table('jeb_events')
                    ->where('jeb_id', $eventId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $imageUrl,
                        'updated_at' => now()
                    ]);

                if ($updated > 0) {
                    $results['success']++;
                    Log::info("Synced event image", ['id' => $eventId, 'url' => $imageUrl]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "No event found with JEB ID {$eventId}";
                }
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = "Failed to update event {$eventId}: " . $e->getMessage();
            }
        }

        if ($showResults) {
            $this->displaySingleResult('Events', $results);
        }

        return $results;
    }

    private function syncUserImages(string $baseUrl, bool $showResults = true): array
    {
        $this->info('Syncing user images...');

        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('users');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            $userId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($userId)) {
                continue;
            }

            $imageUrl = "{$baseUrl}/storage/{$imagePath}";

            try {
                $updated = DB::table('jeb_users')
                    ->where('jeb_id', $userId)
                    ->update([
                        'has_image' => true,
                        'image_path' => $imageUrl,
                        'updated_at' => now()
                    ]);

                if ($updated > 0) {
                    $results['success']++;
                    Log::info("Synced user image", ['id' => $userId, 'url' => $imageUrl]);
                } else {
                    $results['failed']++;
                    $results['errors'][] = "No user found with JEB ID {$userId}";
                }
            } catch (\Exception $e) {
                $results['failed']++;
                $results['errors'][] = "Failed to update user {$userId}: " . $e->getMessage();
            }
        }

        if ($showResults) {
            $this->displaySingleResult('Users', $results);
        }

        return $results;
    }

    private function syncFounderImages(string $baseUrl, bool $showResults = true): array
    {
        $this->info('Syncing founder images...');

        // First, create the founder images table if it doesn't exist
        $this->createFounderImagesTable();

        $results = ['success' => 0, 'failed' => 0, 'errors' => []];
        $localImages = Storage::disk('public')->files('founders');

        foreach ($localImages as $imagePath) {
            $filename = basename($imagePath);
            // Founder images are named like "1_1.png" (startup_id_founder_id)
            if (preg_match('/^(\d+)_(\d+)\./', $filename, $matches)) {
                $startupId = $matches[1];
                $founderId = $matches[2];

                $imageUrl = "{$baseUrl}/storage/{$imagePath}";

                try {
                    DB::table('jeb_founder_images')->updateOrInsert(
                        [
                            'startup_id' => $startupId,
                            'founder_id' => $founderId
                        ],
                        [
                            'image_path' => $imageUrl,
                            'has_image' => true,
                            'updated_at' => now(),
                            'created_at' => now()
                        ]
                    );

                    $results['success']++;
                    Log::info("Synced founder image", [
                        'startup_id' => $startupId,
                        'founder_id' => $founderId,
                        'url' => $imageUrl
                    ]);
                } catch (\Exception $e) {
                    $results['failed']++;
                    $results['errors'][] = "Failed to sync founder {$startupId}_{$founderId}: " . $e->getMessage();
                }
            }
        }

        if ($showResults) {
            $this->displaySingleResult('Founders', $results);
        }

        return $results;
    }

    private function createFounderImagesTable(): void
    {
        if (!DB::getSchemaBuilder()->hasTable('jeb_founder_images')) {
            DB::statement("
                CREATE TABLE jeb_founder_images (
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
                CREATE INDEX idx_jeb_founder_images_startup_founder
                ON jeb_founder_images(startup_id, founder_id)
            ");

            $this->info('Created jeb_founder_images table');
        }
    }

    private function displayResults(array $results)
    {
        $this->newLine();
        $this->info('=== DATABASE SYNC RESULTS ===');

        $totalSuccess = 0;
        $totalFailed = 0;

        foreach ($results as $type => $result) {
            $totalSuccess += $result['success'];
            $totalFailed += $result['failed'];

            $this->line(sprintf(
                '<info>%s:</info> <comment>%d</comment> successful, <comment>%d</comment> failed',
                ucfirst($type),
                $result['success'],
                $result['failed']
            ));

            if (!empty($result['errors'])) {
                foreach ($result['errors'] as $error) {
                    $this->error("  - {$error}");
                }
            }
        }

        $this->newLine();
        $this->line(sprintf(
            '<info>Total:</info> <comment>%d</comment> successful, <comment>%d</comment> failed',
            $totalSuccess,
            $totalFailed
        ));

        $this->showDatabaseStatus();
    }

    private function displaySingleResult(string $type, array $result)
    {
        $this->newLine();
        $this->line(sprintf(
            '<info>%s Sync Results:</info> <comment>%d</comment> successful, <comment>%d</comment> failed',
            $type,
            $result['success'],
            $result['failed']
        ));

        if (!empty($result['errors'])) {
            $this->error('Errors:');
            foreach ($result['errors'] as $error) {
                $this->error("  - {$error}");
            }
        }

        $this->showDatabaseStatus();
    }

    private function showDatabaseStatus()
    {
        $this->newLine();
        $this->info('=== DATABASE STATUS ===');

        try {
            $investorsWithImages = DB::table('jeb_investors')->where('has_image', true)->count();
            $newsWithImages = DB::table('jeb_news')->where('has_image', true)->count();
            $eventsWithImages = DB::table('jeb_events')->where('has_image', true)->count();
            $usersWithImages = DB::table('jeb_users')->where('has_image', true)->count();

            $this->line("Investors with images: <comment>{$investorsWithImages}</comment>");
            $this->line("News with images: <comment>{$newsWithImages}</comment>");
            $this->line("Events with images: <comment>{$eventsWithImages}</comment>");
            $this->line("Users with images: <comment>{$usersWithImages}</comment>");

            if (DB::getSchemaBuilder()->hasTable('jeb_founder_images')) {
                $foundersWithImages = DB::table('jeb_founder_images')->where('has_image', true)->count();
                $this->line("Founders with images: <comment>{$foundersWithImages}</comment>");
            }

        } catch (\Exception $e) {
            $this->error("Could not query database status: " . $e->getMessage());
        }
    }
}
