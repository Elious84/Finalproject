<?php

namespace App\Console\Commands;

use App\Models\JebInvestor;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ImportInvestorsCommand extends Command
{
    protected $signature = 'jeb:import-investors';
    protected $description = 'Import investors data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting investors import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'investors',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // First, get all investors (basic list)
            $this->info('Fetching investors list...');
            $investorsData = $this->jebService->getInvestors();
            
            if (!$investorsData) {
                throw new \Exception('Failed to fetch investors from API');
            }

            $investors = $investorsData['data'] ?? $investorsData;
            $recordsFetched = count($investors);
            $this->info("Found {$recordsFetched} investors");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($investors as $investorBasic) {
                try {
                    $investorId = $investorBasic['id'];
                    
                    // Get detailed investor data
                    $investorDetailed = $this->jebService->getInvestor($investorId);
                    
                    if (!$investorDetailed) {
                        $this->warn("Failed to fetch details for investor ID: {$investorId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $investor = $investorDetailed['data'] ?? $investorDetailed;

                    // Check if investor already exists
                    $existingInvestor = JebInvestor::where('jeb_id', $investor['id'])->first();

                    $data = [
                        'jeb_id' => $investor['id'],
                        'name' => $investor['name'] ?? '',
                        'legal_status' => $investor['legal_status'] ?? null,
                        'address' => $investor['address'] ?? null,
                        'email' => $investor['email'] ?? null,
                        'phone' => $investor['phone'] ?? null,
                        'created_at_jeb' => isset($investor['created_at']) ? 
                            \Carbon\Carbon::parse($investor['created_at']) : null,
                        'description' => $investor['description'] ?? null,
                        'investor_type' => $investor['investor_type'] ?? null,
                        'investment_focus' => $investor['investment_focus'] ?? null,
                        'has_image' => isset($investor['has_image']) ? (bool)$investor['has_image'] : false,
                        'image_path' => $investor['image_path'] ?? null,
                        'image_url' => $investor['image_url'] ?? null,
                        'raw_data' => $investor,
                        'last_synced_at' => now(),
                    ];

                    if ($existingInvestor) {
                        $existingInvestor->update($data);
                        $recordsUpdated++;
                    } else {
                        JebInvestor::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing investor ID {$investorId}: " . $e->getMessage());
                    Log::error('Investor import error', [
                        'investor_id' => $investorId ?? 'unknown',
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
