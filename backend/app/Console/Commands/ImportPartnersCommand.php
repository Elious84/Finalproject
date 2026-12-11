<?php

namespace App\Console\Commands;

use App\Models\JebPartner;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ImportPartnersCommand extends Command
{
    protected $signature = 'jeb:import-partners';
    protected $description = 'Import partners data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting partners import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'partners',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // Get all partners (basic list)
            $this->info('Fetching partners list...');
            $partnersData = $this->jebService->getPartners();
            
            if (!$partnersData) {
                throw new \Exception('Failed to fetch partners from API');
            }

            $partners = $partnersData['data'] ?? $partnersData;
            $recordsFetched = count($partners);
            $this->info("Found {$recordsFetched} partners");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($partners as $partnerBasic) {
                try {
                    $partnerId = $partnerBasic['id'];
                    
                    // Get detailed partner data
                    $partnerDetailed = $this->jebService->getPartner($partnerId);
                    
                    if (!$partnerDetailed) {
                        $this->warn("Failed to fetch details for partner ID: {$partnerId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $partner = $partnerDetailed['data'] ?? $partnerDetailed;

                    // Check if partner already exists
                    $existingPartner = JebPartner::where('jeb_id', $partner['id'])->first();

                    $data = [
                        'jeb_id' => $partner['id'],
                        'name' => $partner['name'] ?? '',
                        'legal_status' => $partner['legal_status'] ?? null,
                        'address' => $partner['address'] ?? null,
                        'email' => $partner['email'] ?? null,
                        'phone' => $partner['phone'] ?? null,
                        'has_image' => isset($partner['has_image']) ? (bool)$partner['has_image'] : false,
                        'image_url' => $partner['image_url'] ?? null,
                        'created_at_jeb' => isset($partner['created_at']) ? 
                            \Carbon\Carbon::parse($partner['created_at']) : null,
                        'description' => $partner['description'] ?? null,
                        'partnership_type' => $partner['partnership_type'] ?? null,
                        'raw_data' => $partner,
                        'last_synced_at' => now(),
                    ];

                    if ($existingPartner) {
                        $existingPartner->update($data);
                        $recordsUpdated++;
                    } else {
                        JebPartner::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing partner ID {$partnerId}: " . $e->getMessage());
                    Log::error('Partner import error', [
                        'partner_id' => $partnerId ?? 'unknown',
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
            
            return Command::SUCCESS;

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
