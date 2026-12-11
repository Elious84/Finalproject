<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\JebApiService;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class SyncAllJebDataToSupabase extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:sync-all-data
                          {entities?* : Specific entities to sync (startups, investors, partners, news, events, users)}
                          {--force : Force update all records even if they exist}
                          {--batch-size=50 : Number of records to process per batch}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Sync all JEB API data to Supabase database with complete information';

    protected $jebApiService;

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
        $entities = $this->argument('entities') ?: ['startups', 'investors', 'partners', 'news', 'events', 'users'];
        $force = $this->option('force');
        $batchSize = (int) $this->option('batch-size');

        $this->info("Starting comprehensive sync of JEB API data to Supabase...");
        $this->info("Entities: " . implode(', ', $entities));
        $this->info("Force update: " . ($force ? 'YES' : 'NO'));

        foreach ($entities as $entity) {
            $this->syncEntity($entity, $force, $batchSize);
        }

        $this->info("\n✅ All JEB API data sync completed!");
    }

    private function syncEntity(string $entity, bool $force, int $batchSize)
    {
        $this->info("\n📊 Syncing {$entity}...");

        try {
            switch ($entity) {
                case 'startups':
                    $this->syncStartups($force, $batchSize);
                    break;
                case 'investors':
                    $this->syncInvestors($force, $batchSize);
                    break;
                case 'partners':
                    $this->syncPartners($force, $batchSize);
                    break;
                case 'news':
                    $this->syncNews($force, $batchSize);
                    break;
                case 'events':
                    $this->syncEvents($force, $batchSize);
                    break;
                case 'users':
                    $this->syncUsers($force, $batchSize);
                    break;
                default:
                    $this->error("Unknown entity: {$entity}");
            }
        } catch (\Exception $e) {
            $this->error("Error syncing {$entity}: " . $e->getMessage());
        }
    }

    private function syncStartups(bool $force, int $batchSize)
    {
        $startups = $this->jebApiService->getStartups();

        if (empty($startups)) {
            $this->warn("No startups found in API");
            return;
        }

        $this->withProgressBar($startups, function ($startup) use ($force) {
            $jebId = $startup['id'];

            // Check if exists
            $exists = DB::table('jeb_startups')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return; // Skip if exists and not forcing
            }

            // Get detailed information for this startup
            try {
                $detailedStartup = $this->jebApiService->getStartup($jebId);
                if ($detailedStartup) {
                    $startup = array_merge($startup, $detailedStartup);
                }
            } catch (\Exception $e) {
                // If detailed fetch fails, continue with basic data
                $this->line("Could not fetch detailed data for startup {$jebId}: " . $e->getMessage());
            }

            $data = [
                'jeb_id' => $jebId,
                'name' => $startup['name'] ?? null,
                'legal_status' => $startup['legal_status'] ?? null,
                'address' => $startup['address'] ?? null,
                'email' => $startup['email'] ?? null,
                'phone' => $startup['phone'] ?? null,
                'sector' => $startup['sector'] ?? null,
                'maturity' => $startup['maturity'] ?? null,
                'website' => $startup['website_url'] ?? $startup['website'] ?? null,
                'description' => $startup['description'] ?? null,
                'social_media_url' => $startup['social_media_url'] ?? null,
                'project_status' => $startup['project_status'] ?? null,
                'needs' => $startup['needs'] ?? null,
                'created_at_jeb' => isset($startup['created_at']) ? Carbon::parse($startup['created_at']) : null,
                'founders_data' => json_encode($startup['founders'] ?? []),
                'raw_data' => json_encode($startup),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_startups')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ Startups synced: " . count($startups));
    }

    private function syncInvestors(bool $force, int $batchSize)
    {
        $investors = $this->jebApiService->getInvestors();

        if (empty($investors)) {
            $this->warn("No investors found in API");
            return;
        }

        $this->withProgressBar($investors, function ($investor) use ($force) {
            $jebId = $investor['id'];

            $exists = DB::table('jeb_investors')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return;
            }

            // Get detailed information for this investor
            try {
                $detailedInvestor = $this->jebApiService->getInvestor($jebId);
                if ($detailedInvestor) {
                    $investor = array_merge($investor, $detailedInvestor);
                }
            } catch (\Exception $e) {
                // If detailed fetch fails, continue with basic data
            }

            $data = [
                'jeb_id' => $jebId,
                'name' => $investor['name'] ?? null,
                'legal_status' => $investor['legal_status'] ?? null,
                'address' => $investor['address'] ?? null,
                'email' => $investor['email'] ?? null,
                'phone' => $investor['phone'] ?? null,
                'created_at_jeb' => isset($investor['created_at']) ? Carbon::parse($investor['created_at']) : null,
                'description' => $investor['description'] ?? null,
                'investor_type' => $investor['investor_type'] ?? null,
                'investment_focus' => $investor['investment_focus'] ?? null,
                'raw_data' => json_encode($investor),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_investors')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ Investors synced: " . count($investors));
    }

    private function syncPartners(bool $force, int $batchSize)
    {
        $partners = $this->jebApiService->getPartners();

        if (empty($partners)) {
            $this->warn("No partners found in API");
            return;
        }

        $this->withProgressBar($partners, function ($partner) use ($force) {
            $jebId = $partner['id'];

            $exists = DB::table('jeb_partners')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return;
            }

            $data = [
                'jeb_id' => $jebId,
                'name' => $partner['name'] ?? null,
                'legal_status' => $partner['legal_status'] ?? null,
                'address' => $partner['address'] ?? null,
                'email' => $partner['email'] ?? null,
                'phone' => $partner['phone'] ?? null,
                'created_at_jeb' => isset($partner['created_at']) ? Carbon::parse($partner['created_at']) : null,
                'description' => $partner['description'] ?? null,
                'partnership_type' => $partner['partnership_type'] ?? null,
                'raw_data' => json_encode($partner),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_partners')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ Partners synced: " . count($partners));
    }

    private function syncNews(bool $force, int $batchSize)
    {
        $news = $this->jebApiService->getNews();

        if (empty($news)) {
            $this->warn("No news found in API");
            return;
        }

        $this->withProgressBar($news, function ($newsItem) use ($force) {
            $jebId = $newsItem['id'];

            $exists = DB::table('jeb_news')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return;
            }

            $data = [
                'jeb_id' => $jebId,
                'title' => $newsItem['title'] ?? null,
                'content' => $newsItem['content'] ?? null,
                'news_date' => isset($newsItem['news_date']) ? Carbon::parse($newsItem['news_date']) : null,
                'location' => $newsItem['location'] ?? null,
                'category' => $newsItem['category'] ?? null,
                'startup_id' => $newsItem['startup_id'] ?? null,
                'raw_data' => json_encode($newsItem),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_news')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ News synced: " . count($news));
    }

    private function syncEvents(bool $force, int $batchSize)
    {
        $events = $this->jebApiService->getEvents();

        if (empty($events)) {
            $this->warn("No events found in API");
            return;
        }

        $this->withProgressBar($events, function ($event) use ($force) {
            $jebId = $event['id'];

            $exists = DB::table('jeb_events')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return;
            }

            $data = [
                'jeb_id' => $jebId,
                'name' => $event['name'] ?? null,
                'description' => $event['description'] ?? null,
                'event_date' => isset($event['dates']) ? Carbon::parse($event['dates']) : null,
                'dates' => $event['dates'] ?? null, // Store original date string
                'location' => $event['location'] ?? null,
                'event_type' => $event['event_type'] ?? null,
                'target_audience' => $event['target_audience'] ?? null,
                'raw_data' => json_encode($event),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_events')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ Events synced: " . count($events));
    }

    private function syncUsers(bool $force, int $batchSize)
    {
        $users = $this->jebApiService->getUsers();

        if (empty($users)) {
            $this->warn("No users found in API");
            return;
        }

        $this->withProgressBar($users, function ($user) use ($force) {
            $jebId = $user['id'];

            $exists = DB::table('jeb_users')->where('jeb_id', $jebId)->exists();

            if ($exists && !$force) {
                return;
            }

            $data = [
                'jeb_id' => $jebId,
                'name' => $user['name'] ?? null,
                'email' => $user['email'] ?? null,
                'role' => $user['role'] ?? null,
                'founder_id' => $user['founder_id'] ?? null,
                'investor_id' => $user['investor_id'] ?? null,
                'raw_data' => json_encode($user),
                'last_synced_at' => Carbon::now(),
                'updated_at' => Carbon::now(),
            ];

            if (!$exists) {
                $data['created_at'] = Carbon::now();
            }

            DB::table('jeb_users')->updateOrInsert(['jeb_id' => $jebId], $data);
        });

        $this->info("\n✅ Users synced: " . count($users));
    }
}
