<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\SupabaseImageService;
use Illuminate\Support\Facades\DB;

class UploadImagesToSupabase extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'supabase:upload-images {type? : Type of images to upload (all, investors, news, events, users, founders)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Upload JEB images to Supabase storage and update database records';

    private SupabaseImageService $supabaseService;

    public function __construct(SupabaseImageService $supabaseService)
    {
        parent::__construct();
        $this->supabaseService = $supabaseService;
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $type = $this->argument('type') ?? 'all';

        $this->info("Starting upload to Supabase for type: {$type}");
        $this->info("Supabase URL: " . config('services.supabase.url'));

        // Verify Supabase configuration
        if (!config('services.supabase.url') || !config('services.supabase.anon_key')) {
            $this->error('Supabase configuration is missing. Please check your .env file.');
            $this->info('Required variables: SUPABASE_URL, SUPABASE_ANON_KEY');
            return 1;
        }

        // Create founder images table if needed
        if ($type === 'all' || $type === 'founders') {
            $this->info('Creating founder images table if it doesn\'t exist...');
            $this->supabaseService->createFounderImagesTable();
        }

        switch ($type) {
            case 'all':
                $this->uploadAllImages();
                break;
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
            case 'founders':
                $this->uploadFounderImages();
                break;
            default:
                $this->error("Invalid type: {$type}. Available types: all, investors, news, events, users, founders");
                return 1;
        }

        $this->info('Upload to Supabase completed!');
        return 0;
    }

    private function uploadAllImages()
    {
        $this->info('Uploading all images to Supabase...');

        $results = $this->supabaseService->uploadAllImages();

        $this->displayResults($results);
    }

    private function uploadInvestorImages()
    {
        $this->info('Uploading investor images...');

        $results = $this->supabaseService->uploadInvestorImages();

        $this->displaySingleResult('Investors', $results);
    }

    private function uploadNewsImages()
    {
        $this->info('Uploading news images...');

        $results = $this->supabaseService->uploadNewsImages();

        $this->displaySingleResult('News', $results);
    }

    private function uploadEventImages()
    {
        $this->info('Uploading event images...');

        $results = $this->supabaseService->uploadEventImages();

        $this->displaySingleResult('Events', $results);
    }

    private function uploadUserImages()
    {
        $this->info('Uploading user images...');

        $results = $this->supabaseService->uploadUserImages();

        $this->displaySingleResult('Users', $results);
    }

    private function uploadFounderImages()
    {
        $this->info('Uploading founder images...');

        $results = $this->supabaseService->uploadFounderImages();

        $this->displaySingleResult('Founders', $results);
    }

    private function displayResults(array $results)
    {
        $this->newLine();
        $this->info('=== SUPABASE UPLOAD RESULTS ===');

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

        // Show database status
        $this->showDatabaseStatus();
    }

    private function displaySingleResult(string $type, array $result)
    {
        $this->newLine();
        $this->line(sprintf(
            '<info>%s Upload Results:</info> <comment>%d</comment> successful, <comment>%d</comment> failed',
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

            // Check if founder images table exists
            if (DB::getSchemaBuilder()->hasTable('jeb_founder_images')) {
                $foundersWithImages = DB::table('jeb_founder_images')->where('has_image', true)->count();
                $this->line("Founders with images: <comment>{$foundersWithImages}</comment>");
            }

        } catch (\Exception $e) {
            $this->error("Could not query database status: " . $e->getMessage());
        }
    }
}
