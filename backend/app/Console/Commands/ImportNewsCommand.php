<?php

namespace App\Console\Commands;

use App\Models\JebNews;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ImportNewsCommand extends Command
{
    protected $signature = 'jeb:import-news';
    protected $description = 'Import news data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting news import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'news',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // First, get all news (basic list)
            $this->info('Fetching news list...');
            $newsData = $this->jebService->getNews();
            
            if (!$newsData) {
                throw new \Exception('Failed to fetch news from API');
            }

            $newsList = $newsData['data'] ?? $newsData;
            $recordsFetched = count($newsList);
            $this->info("Found {$recordsFetched} news items");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($newsList as $newsBasic) {
                try {
                    $newsId = $newsBasic['id'];
                    
                    // Get detailed news data
                    $newsDetailed = $this->jebService->getNewsItem($newsId);
                    
                    if (!$newsDetailed) {
                        $this->warn("Failed to fetch details for news ID: {$newsId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $news = $newsDetailed['data'] ?? $newsDetailed;

                    // Check if news already exists
                    $existingNews = JebNews::where('jeb_id', $news['id'])->first();

                    $data = [
                        'jeb_id' => $news['id'],
                        'title' => $news['title'] ?? '',
                        'content' => $news['content'] ?? null,
                        'news_date' => isset($news['news_date']) ? 
                            \Carbon\Carbon::parse($news['news_date'])->format('Y-m-d') : null,
                        'location' => $news['location'] ?? null,
                        'category' => $news['category'] ?? null,
                        'startup_id' => $news['startup_id'] ?? null,
                        'has_image' => isset($news['has_image']) ? (bool)$news['has_image'] : false,
                        'image_path' => $news['image_path'] ?? null,
                        'image_url' => $news['image_url'] ?? null,
                        'raw_data' => $news,
                        'last_synced_at' => now(),
                    ];

                    if ($existingNews) {
                        $existingNews->update($data);
                        $recordsUpdated++;
                    } else {
                        JebNews::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing news ID {$newsId}: " . $e->getMessage());
                    Log::error('News import error', [
                        'news_id' => $newsId ?? 'unknown',
                        'error' => $e->getMessage()
                    ]);
                    $recordsFailed++;
                }

                $bar->advance();
            }

            $bar->finish();
            $this->newLine();

            // Update sync log
            $syncLog->update([
                'status' => 'success',
                'completed_at' => now(),
                'records_fetched' => $recordsFetched,
                'records_created' => $recordsCreated,
                'records_updated' => $recordsUpdated,
                'records_failed' => $recordsFailed,
                'sync_details' => [
                    'summary' => "Fetched: {$recordsFetched}, Created: {$recordsCreated}, Updated: {$recordsUpdated}, Failed: {$recordsFailed}"
                ]
            ]);

            $this->info("Import completed successfully!");
            $this->info("Records fetched: {$recordsFetched}");
            $this->info("Records created: {$recordsCreated}");
            $this->info("Records updated: {$recordsUpdated}");
            $this->info("Records failed: {$recordsFailed}");

        } catch (\Exception $e) {
            $this->error('Import failed: ' . $e->getMessage());
            
            $syncLog->update([
                'status' => 'failed',
                'completed_at' => now(),
                'records_fetched' => $recordsFetched,
                'records_created' => $recordsCreated,
                'records_updated' => $recordsUpdated,
                'records_failed' => $recordsFailed,
                'error_message' => $e->getMessage(),
            ]);

            return Command::FAILURE;
        }

        return Command::SUCCESS;
    }
}
