<?php

namespace App\Console\Commands;

use App\Models\JebEvent;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ImportEventsCommand extends Command
{
    protected $signature = 'jeb:import-events';
    protected $description = 'Import events data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting events import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'events',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // First, get all events (basic list)
            $this->info('Fetching events list...');
            $eventsData = $this->jebService->getEvents();
            
            if (!$eventsData) {
                throw new \Exception('Failed to fetch events from API');
            }

            $events = $eventsData['data'] ?? $eventsData;
            $recordsFetched = count($events);
            $this->info("Found {$recordsFetched} events");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($events as $eventBasic) {
                try {
                    $eventId = $eventBasic['id'];
                    
                    // Get detailed event data
                    $eventDetailed = $this->jebService->getEvent($eventId);
                    
                    if (!$eventDetailed) {
                        $this->warn("Failed to fetch details for event ID: {$eventId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $event = $eventDetailed['data'] ?? $eventDetailed;

                    // Check if event already exists
                    $existingEvent = JebEvent::where('jeb_id', $event['id'])->first();

                    $data = [
                        'jeb_id' => $event['id'],
                        'name' => $event['name'] ?? '',
                        'description' => $event['description'] ?? null,
                        'event_date' => isset($event['event_date']) ? 
                            \Carbon\Carbon::parse($event['event_date']) : null,
                        'location' => $event['location'] ?? null,
                        'event_type' => $event['event_type'] ?? null,
                        'target_audience' => $event['target_audience'] ?? null,
                        'has_image' => isset($event['has_image']) ? (bool)$event['has_image'] : false,
                        'image_path' => $event['image_path'] ?? null,
                        'image_url' => $event['image_url'] ?? null,
                        'raw_data' => $event,
                        'last_synced_at' => now(),
                    ];

                    if ($existingEvent) {
                        $existingEvent->update($data);
                        $recordsUpdated++;
                    } else {
                        JebEvent::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing event ID {$eventId}: " . $e->getMessage());
                    Log::error('Event import error', [
                        'event_id' => $eventId ?? 'unknown',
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
