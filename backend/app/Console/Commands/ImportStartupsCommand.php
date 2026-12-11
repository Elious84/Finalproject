<?php

namespace App\Console\Commands;

use App\Models\JebStartup;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ImportStartupsCommand extends Command
{
    protected $signature = 'jeb:import-startups';
    protected $description = 'Import startups data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting startups import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'startups',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // First, get all startups (basic list)
            $this->info('Fetching startups list...');
            $startupsData = $this->jebService->getStartups();
            
            if (!$startupsData) {
                throw new \Exception('Failed to fetch startups from API');
            }

            $startups = $startupsData['data'] ?? $startupsData;
            $recordsFetched = count($startups);
            $this->info("Found {$recordsFetched} startups");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($startups as $startupBasic) {
                try {
                    $startupId = $startupBasic['id'];
                    
                    // Get detailed startup data
                    $startupDetailed = $this->jebService->getStartup($startupId);
                    
                    if (!$startupDetailed) {
                        $this->warn("Failed to fetch details for startup ID: {$startupId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $startup = $startupDetailed['data'] ?? $startupDetailed;

                    // Check if startup already exists
                    $existingStartup = JebStartup::where('jeb_id', $startup['id'])->first();

                    $data = [
                        'jeb_id' => $startup['id'],
                        'name' => $startup['name'] ?? '',
                        'legal_status' => $startup['legal_status'] ?? null,
                        'address' => $startup['address'] ?? null,
                        'email' => $startup['email'] ?? null,
                        'phone' => $startup['phone'] ?? null,
                        'sector' => $startup['sector'] ?? null,
                        'maturity' => $startup['maturity'] ?? null,
                        'website' => $startup['website'] ?? null,
                        'description' => $startup['description'] ?? null,
                        'social_media_url' => $startup['social_media_url'] ?? null,
                        'project_status' => $startup['project_status'] ?? null,
                        'needs' => $startup['needs'] ?? null,
                        'founders_data' => $startup['founders'] ?? null,
                        'has_image' => isset($startup['has_image']) ? (bool)$startup['has_image'] : false,
                        'image_path' => $startup['image_path'] ?? null,
                        'image_url' => $startup['image_url'] ?? null,
                        'raw_data' => $startup,
                        'last_synced_at' => now(),
                    ];

                    if ($existingStartup) {
                        $existingStartup->update($data);
                        $recordsUpdated++;
                    } else {
                        JebStartup::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing startup ID {$startupId}: " . $e->getMessage());
                    Log::error('Startup import error', [
                        'startup_id' => $startupId ?? 'unknown',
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
