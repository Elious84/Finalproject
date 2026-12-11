<?php

namespace App\Console\Commands;

use App\Models\JebInvestor;
use App\Models\JebNews;
use App\Models\JebEvent;
use App\Models\JebUser;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class UploadJebImagesCommand extends Command
{
    protected $signature = 'jeb:upload-images {--type=all : Type of images to upload (all, investors, news, events, users)}';
    protected $description = 'Upload JEB images to Supabase storage and update database records';

    private ?string $supabaseUrl;
    private ?string $supabaseKey;
    private string $bucketName;

    public function __construct()
    {
        parent::__construct();
        $this->supabaseUrl = config('services.supabase.url');
        $this->supabaseKey = config('services.supabase.service_role_key'); // Use service role for admin operations
        $this->bucketName = config('services.supabase.storage_bucket', 'images');
    }

    public function handle()
    {
        if (empty($this->supabaseUrl) || empty($this->supabaseKey)) {
            $this->error('Supabase configuration missing. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file.');
            $this->info('For now, we\'ll just update the local file paths in the database.');
        }

        $type = $this->option('type');
        $basePath = storage_path('jeb_images');

        if (!is_dir($basePath)) {
            $this->error("Images directory not found: {$basePath}");
            return Command::FAILURE;
        }

        $this->info("Starting image upload process for: {$type}");

        switch ($type) {
            case 'investors':
                $this->uploadInvestorImages();
                break;
            case 'news':
                $this->uploadNewsImages();
                break;
            case 'events':
                $this->uploadEventImages();
                break;
            case 'users':
                $this->uploadUserImages();
                break;
            case 'all':
                $this->uploadInvestorImages();
                $this->uploadNewsImages();
                $this->uploadEventImages();
                $this->uploadUserImages();
                break;
            default:
                $this->error("Invalid type: {$type}. Use: all, investors, news, events, or users");
                return Command::FAILURE;
        }

        $this->info('Image upload process completed!');
        return Command::SUCCESS;
    }

    private function uploadInvestorImages(): void
    {
        $this->info('Uploading investor images...');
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
                $this->warn("Investor with JEB ID {$investorId} not found in database");
                $failed++;
                $bar->advance();
                continue;
            }

            // Upload to Supabase if configured
            $imageUrl = null;
            $imagePath = null;

            if ($this->supabaseUrl && $this->supabaseKey) {
                $remotePath = "investors/{$filename}";
                $uploadResult = $this->uploadToSupabase($filePath, $remotePath);
                
                if ($uploadResult['success']) {
                    $imageUrl = $uploadResult['url'];
                    $imagePath = $remotePath;
                }
            } else {
                // Local path fallback
                $imagePath = "jeb_images/investors/{$filename}";
                $imageUrl = asset("storage/jeb_images/investors/{$filename}");
            }

            // Update database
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

    private function uploadNewsImages(): void
    {
        $this->info('Uploading news images...');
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
                $this->warn("News with JEB ID {$newsId} not found in database");
                $failed++;
                $bar->advance();
                continue;
            }

            // Upload to Supabase if configured
            $imageUrl = null;
            $imagePath = null;

            if ($this->supabaseUrl && $this->supabaseKey) {
                $remotePath = "news/{$filename}";
                $uploadResult = $this->uploadToSupabase($filePath, $remotePath);
                
                if ($uploadResult['success']) {
                    $imageUrl = $uploadResult['url'];
                    $imagePath = $remotePath;
                }
            } else {
                // Local path fallback
                $imagePath = "jeb_images/news/{$filename}";
                $imageUrl = asset("storage/jeb_images/news/{$filename}");
            }

            // Update database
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

    private function uploadEventImages(): void
    {
        $this->info('Uploading event images...');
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
                $this->warn("Event with JEB ID {$eventId} not found in database");
                $failed++;
                $bar->advance();
                continue;
            }

            // Upload to Supabase if configured
            $imageUrl = null;
            $imagePath = null;

            if ($this->supabaseUrl && $this->supabaseKey) {
                $remotePath = "events/{$filename}";
                $uploadResult = $this->uploadToSupabase($filePath, $remotePath);
                
                if ($uploadResult['success']) {
                    $imageUrl = $uploadResult['url'];
                    $imagePath = $remotePath;
                }
            } else {
                // Local path fallback
                $imagePath = "jeb_images/events/{$filename}";
                $imageUrl = asset("storage/jeb_images/events/{$filename}");
            }

            // Update database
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

    private function uploadUserImages(): void
    {
        $this->info('Uploading user images...');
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
                $this->warn("User with JEB ID {$userId} not found in database");
                $failed++;
                $bar->advance();
                continue;
            }

            // Upload to Supabase if configured
            $imageUrl = null;
            $imagePath = null;

            if ($this->supabaseUrl && $this->supabaseKey) {
                $remotePath = "users/{$filename}";
                $uploadResult = $this->uploadToSupabase($filePath, $remotePath);
                
                if ($uploadResult['success']) {
                    $imageUrl = $uploadResult['url'];
                    $imagePath = $remotePath;
                }
            } else {
                // Local path fallback
                $imagePath = "jeb_images/users/{$filename}";
                $imageUrl = asset("storage/jeb_images/users/{$filename}");
            }

            // Update database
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

    private function uploadToSupabase(string $localPath, string $remotePath): array
    {
        try {
            $imageContent = file_get_contents($localPath);
            
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $this->supabaseKey,
                'Content-Type' => 'image/png',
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
}
