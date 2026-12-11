<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\JebApiService;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class ExtractJebImages extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:extract-images {type? : Type of images to extract (all, founders, investors, news, events, users)} {--id= : Specific ID to extract} {--startup-id= : Startup ID for founder images}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Extract and download images from JEB Incubator API';

    private JebApiService $jebApiService;

    public function __construct(JebApiService $jebApiService)
    {
        parent::__construct();
        $this->jebApiService = $jebApiService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $type = $this->argument('type') ?? 'all';
        $specificId = $this->option('id');
        $startupId = $this->option('startup-id');

        $this->info("Starting JEB image extraction for type: {$type}");

        switch ($type) {
            case 'all':
                $this->extractAllImages();
                break;
            case 'founders':
                $this->extractFounderImages($specificId, $startupId);
                break;
            case 'investors':
                $this->extractInvestorImages($specificId);
                break;
            case 'news':
                $this->extractNewsImages($specificId);
                break;
            case 'events':
                $this->extractEventImages($specificId);
                break;
            case 'users':
                $this->extractUserImages($specificId);
                break;
            default:
                $this->error("Invalid type: {$type}. Available types: all, founders, investors, news, events, users");
                return 1;
        }

        $this->info('Image extraction completed!');
        return 0;
    }

    private function extractAllImages()
    {
        $this->info('Extracting all types of images...');

        $this->extractInvestorImages();
        $this->extractNewsImages();
        $this->extractEventImages();
        $this->extractUserImages();
        $this->extractFounderImages();
    }

    private function extractFounderImages(?string $founderId = null, ?string $startupId = null)
    {
        $this->info('Extracting founder images...');

        if ($founderId && $startupId) {
            $this->downloadFounderImage((int)$startupId, (int)$founderId);
            return;
        }

        // Get all startups first
        $startups = $this->jebApiService->getStartups();
        if (!$startups) {
            $this->error('Failed to fetch startups data');
            return;
        }

        $progressBar = $this->output->createProgressBar(count($startups));
        $progressBar->start();

        foreach ($startups as $startup) {
            if (isset($startup['founders']) && is_array($startup['founders'])) {
                foreach ($startup['founders'] as $founder) {
                    if (isset($founder['id'])) {
                        $this->downloadFounderImage($startup['id'], $founder['id']);
                    }
                }
            }
            $progressBar->advance();
        }

        $progressBar->finish();
        $this->newLine();
    }

    private function extractInvestorImages(?string $investorId = null)
    {
        $this->info('Extracting investor images...');

        if ($investorId) {
            $this->downloadInvestorImage((int)$investorId);
            return;
        }

        $investors = $this->jebApiService->getInvestors();
        if (!$investors) {
            $this->error('Failed to fetch investors data');
            return;
        }

        $progressBar = $this->output->createProgressBar(count($investors));
        $progressBar->start();

        foreach ($investors as $investor) {
            $this->downloadInvestorImage($investor['id']);
            $progressBar->advance();
        }

        $progressBar->finish();
        $this->newLine();
    }

    private function extractNewsImages(?string $newsId = null)
    {
        $this->info('Extracting news images...');

        if ($newsId) {
            $this->downloadNewsImage((int)$newsId);
            return;
        }

        $news = $this->jebApiService->getNews();
        if (!$news) {
            $this->error('Failed to fetch news data');
            return;
        }

        $progressBar = $this->output->createProgressBar(count($news));
        $progressBar->start();

        foreach ($news as $newsItem) {
            $this->downloadNewsImage($newsItem['id']);
            $progressBar->advance();
        }

        $progressBar->finish();
        $this->newLine();
    }

    private function extractEventImages(?string $eventId = null)
    {
        $this->info('Extracting event images...');

        if ($eventId) {
            $this->downloadEventImage((int)$eventId);
            return;
        }

        $events = $this->jebApiService->getEvents();
        if (!$events) {
            $this->error('Failed to fetch events data');
            return;
        }

        $progressBar = $this->output->createProgressBar(count($events));
        $progressBar->start();

        foreach ($events as $event) {
            $this->downloadEventImage($event['id']);
            $progressBar->advance();
        }

        $progressBar->finish();
        $this->newLine();
    }

    private function extractUserImages(?string $userId = null)
    {
        $this->info('Extracting user images...');

        if ($userId) {
            $this->downloadUserImage((int)$userId);
            return;
        }

        $users = $this->jebApiService->getUsers();
        if (!$users) {
            $this->error('Failed to fetch users data');
            return;
        }

        $progressBar = $this->output->createProgressBar(count($users));
        $progressBar->start();

        foreach ($users as $user) {
            $this->downloadUserImage($user['id']);
            $progressBar->advance();
        }

        $progressBar->finish();
        $this->newLine();
    }

    private function downloadFounderImage(int $startupId, int $founderId): bool
    {
        try {
            $imageData = $this->jebApiService->getFounderImage($startupId, $founderId);

            if (!$imageData) {
                $this->warn("No image found for founder {$founderId} in startup {$startupId}");
                return false;
            }

            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "founders/{$startupId}_{$founderId}.{$extension}";

            Storage::disk('public')->put($filename, $imageData['content']);

            return true;
        } catch (\Exception $e) {
            $this->error("Failed to download founder image {$startupId}_{$founderId}: {$e->getMessage()}");
            return false;
        }
    }

    private function downloadInvestorImage(int $investorId): bool
    {
        try {
            $imageData = $this->jebApiService->getInvestorImage($investorId);

            if (!$imageData) {
                $this->warn("No image found for investor {$investorId}");
                return false;
            }

            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "investors/{$investorId}.{$extension}";

            Storage::disk('public')->put($filename, $imageData['content']);

            return true;
        } catch (\Exception $e) {
            $this->error("Failed to download investor image {$investorId}: {$e->getMessage()}");
            return false;
        }
    }

    private function downloadNewsImage(int $newsId): bool
    {
        try {
            $imageData = $this->jebApiService->getNewsImage($newsId);

            if (!$imageData) {
                $this->warn("No image found for news {$newsId}");
                return false;
            }

            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "news/{$newsId}.{$extension}";

            Storage::disk('public')->put($filename, $imageData['content']);

            return true;
        } catch (\Exception $e) {
            $this->error("Failed to download news image {$newsId}: {$e->getMessage()}");
            return false;
        }
    }

    private function downloadEventImage(int $eventId): bool
    {
        try {
            $imageData = $this->jebApiService->getEventImage($eventId);

            if (!$imageData) {
                $this->warn("No image found for event {$eventId}");
                return false;
            }

            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "events/{$eventId}.{$extension}";

            Storage::disk('public')->put($filename, $imageData['content']);

            return true;
        } catch (\Exception $e) {
            $this->error("Failed to download event image {$eventId}: {$e->getMessage()}");
            return false;
        }
    }

    private function downloadUserImage(int $userId): bool
    {
        try {
            $imageData = $this->jebApiService->getUserImage($userId);

            if (!$imageData) {
                $this->warn("No image found for user {$userId}");
                return false;
            }

            $extension = $this->getExtensionFromContentType($imageData['content_type']);
            $filename = "users/{$userId}.{$extension}";

            Storage::disk('public')->put($filename, $imageData['content']);

            return true;
        } catch (\Exception $e) {
            $this->error("Failed to download user image {$userId}: {$e->getMessage()}");
            return false;
        }
    }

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
