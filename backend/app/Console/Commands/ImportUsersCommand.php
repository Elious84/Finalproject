<?php

namespace App\Console\Commands;

use App\Models\JebUser;
use App\Models\JebSyncLog;
use App\Services\JebApiService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ImportUsersCommand extends Command
{
    protected $signature = 'jeb:import-users';
    protected $description = 'Import users data from JEB API';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Starting users import...');
        
        // Create sync log
        $syncLog = JebSyncLog::create([
            'entity_type' => 'users',
            'status' => 'started',
            'started_at' => now(),
        ]);

        $recordsFetched = 0;
        $recordsCreated = 0;
        $recordsUpdated = 0;
        $recordsFailed = 0;

        try {
            // First, get all users (basic list)
            $this->info('Fetching users list...');
            $usersData = $this->jebService->getUsers();
            
            if (!$usersData) {
                throw new \Exception('Failed to fetch users from API');
            }

            $users = $usersData['data'] ?? $usersData;
            $recordsFetched = count($users);
            $this->info("Found {$recordsFetched} users");

            // Progress bar
            $bar = $this->output->createProgressBar($recordsFetched);
            $bar->start();

            foreach ($users as $userBasic) {
                try {
                    $userId = $userBasic['id'];
                    
                    // Get detailed user data
                    $userDetailed = $this->jebService->getUser($userId);
                    
                    if (!$userDetailed) {
                        $this->warn("Failed to fetch details for user ID: {$userId}");
                        $recordsFailed++;
                        $bar->advance();
                        continue;
                    }

                    $user = $userDetailed['data'] ?? $userDetailed;

                    // Check if user already exists
                    $existingUser = JebUser::where('jeb_id', $user['id'])->first();

                    $data = [
                        'jeb_id' => $user['id'],
                        'name' => $user['name'] ?? '',
                        'firstname' => $user['firstname'] ?? null,
                        'email' => $user['email'] ?? null,
                        'password' => $user['password'] ?? null,
                        'role' => $user['role'] ?? null,
                        'founder_id' => $user['founder_id'] ?? null,
                        'investor_id' => $user['investor_id'] ?? null,
                        'has_image' => isset($user['has_image']) ? (bool)$user['has_image'] : false,
                        'image_path' => $user['image_path'] ?? null,
                        'image_url' => $user['image_url'] ?? null,
                        'raw_data' => $user,
                        'last_synced_at' => now(),
                    ];

                    if ($existingUser) {
                        $existingUser->update($data);
                        $recordsUpdated++;
                    } else {
                        JebUser::create($data);
                        $recordsCreated++;
                    }

                } catch (\Exception $e) {
                    $this->error("Error processing user ID {$userId}: " . $e->getMessage());
                    Log::error('User import error', [
                        'user_id' => $userId ?? 'unknown',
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
