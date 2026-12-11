<?php

namespace App\Console\Commands;

use App\Models\JebInvestor;
use App\Models\JebNews;
use App\Models\JebEvent;
use App\Models\JebUser;
use Illuminate\Console\Command;

class UpdateImagePathsCommand extends Command
{
    protected $signature = 'jeb:update-image-paths {--type=all : Type of images to update (all, investors, news, events, users)}';
    protected $description = 'Update JEB database records with local image paths';

    public function handle()
    {
        $type = $this->option('type');
        $basePath = storage_path('jeb_images');

        if (!is_dir($basePath)) {
            $this->error("Images directory not found: {$basePath}");
            return Command::FAILURE;
        }

        $this->info("Updating image paths for: {$type}");

        switch ($type) {
            case 'investors':
                $this->updateInvestorPaths();
                break;
            case 'news':
                $this->updateNewsPaths();
                break;
            case 'events':
                $this->updateEventPaths();
                break;
            case 'users':
                $this->updateUserPaths();
                break;
            case 'all':
                $this->updateInvestorPaths();
                $this->updateNewsPaths();
                $this->updateEventPaths();
                $this->updateUserPaths();
                break;
            default:
                $this->error("Invalid type: {$type}. Use: all, investors, news, events, or users");
                return Command::FAILURE;
        }

        $this->info('Image paths update completed!');
        return Command::SUCCESS;
    }

    private function updateInvestorPaths(): void
    {
        $this->info('Updating investor image paths...');
        $imagesPath = storage_path('jeb_images/investors');
        
        if (!is_dir($imagesPath)) {
            $this->warn('Investors images directory not found');
            return;
        }

        $files = glob($imagesPath . '/*.png');
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        $success = 0;
        $failed = 0;

        foreach ($files as $filePath) {
            $filename = basename($filePath);
            $investorId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($investorId)) {
                $bar->advance();
                continue;
            }

            $investor = JebInvestor::where('jeb_id', $investorId)->first();
            if (!$investor) {
                $failed++;
                $bar->advance();
                continue;
            }

            $imagePath = "jeb_images/investors/{$filename}";
            $imageUrl = url("storage/jeb_images/investors/{$filename}");

            $investor->update([
                'has_image' => true,
                'image_path' => $imagePath,
                'image_url' => $imageUrl,
            ]);

            $success++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Investors: {$success} successful, {$failed} failed");
    }

    private function updateNewsPaths(): void
    {
        $this->info('Updating news image paths...');
        $imagesPath = storage_path('jeb_images/newss'); // Note: "newss" folder name
        
        if (!is_dir($imagesPath)) {
            $this->warn('News images directory not found');
            return;
        }

        $files = glob($imagesPath . '/*.png');
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        $success = 0;
        $failed = 0;

        foreach ($files as $filePath) {
            $filename = basename($filePath);
            $newsId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($newsId)) {
                $bar->advance();
                continue;
            }

            $news = JebNews::where('jeb_id', $newsId)->first();
            if (!$news) {
                $failed++;
                $bar->advance();
                continue;
            }

            $imagePath = "jeb_images/news/{$filename}";
            $imageUrl = url("storage/jeb_images/news/{$filename}");

            $news->update([
                'has_image' => true,
                'image_path' => $imagePath,
                'image_url' => $imageUrl,
            ]);

            $success++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("News: {$success} successful, {$failed} failed");
    }

    private function updateEventPaths(): void
    {
        $this->info('Updating event image paths...');
        $imagesPath = storage_path('jeb_images/events');
        
        if (!is_dir($imagesPath)) {
            $this->warn('Events images directory not found');
            return;
        }

        $files = glob($imagesPath . '/*.png');
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        $success = 0;
        $failed = 0;

        foreach ($files as $filePath) {
            $filename = basename($filePath);
            $eventId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($eventId)) {
                $bar->advance();
                continue;
            }

            $event = JebEvent::where('jeb_id', $eventId)->first();
            if (!$event) {
                $failed++;
                $bar->advance();
                continue;
            }

            $imagePath = "jeb_images/events/{$filename}";
            $imageUrl = url("storage/jeb_images/events/{$filename}");

            $event->update([
                'has_image' => true,
                'image_path' => $imagePath,
                'image_url' => $imageUrl,
            ]);

            $success++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Events: {$success} successful, {$failed} failed");
    }

    private function updateUserPaths(): void
    {
        $this->info('Updating user image paths...');
        $imagesPath = storage_path('jeb_images/users');
        
        if (!is_dir($imagesPath)) {
            $this->warn('Users images directory not found');
            return;
        }

        $files = glob($imagesPath . '/*.png');
        $bar = $this->output->createProgressBar(count($files));
        $bar->start();

        $success = 0;
        $failed = 0;

        foreach ($files as $filePath) {
            $filename = basename($filePath);
            $userId = pathinfo($filename, PATHINFO_FILENAME);

            if (!is_numeric($userId)) {
                $bar->advance();
                continue;
            }

            $user = JebUser::where('jeb_id', $userId)->first();
            if (!$user) {
                $failed++;
                $bar->advance();
                continue;
            }

            $imagePath = "jeb_images/users/{$filename}";
            $imageUrl = url("storage/jeb_images/users/{$filename}");

            $user->update([
                'has_image' => true,
                'image_path' => $imagePath,
                'image_url' => $imageUrl,
            ]);

            $success++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Users: {$success} successful, {$failed} failed");
    }
}
