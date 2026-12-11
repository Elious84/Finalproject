<?php

require_once __DIR__ . '/../vendor/autoload.php';

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

// Bootstrap Laravel application
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

/**
 * JEB API Full Synchronization Script
 * 
 * This script synchronizes all data from JEB API to Supabase database
 * - Only adds new records when necessary
 * - Updates existing records when data changes
 * - Never deletes records (keeps historical data)
 * - Preserves existing image_url columns (base64 data)
 */

class JebFullSync
{
    private string $baseUrl = 'https://api.jeb-incubator.com';
    private ?string $groupToken;

    // Table mappings
    private array $tables = [
        'startups' => 'jeb_startups',
        'investors' => 'jeb_investors', 
        'partners' => 'jeb_partners',
        'news' => 'jeb_news',
        'events' => 'jeb_events',
        'users' => 'jeb_users'
    ];

    public function __construct()
    {
        $this->groupToken = env('JEB_INCUBATOR_GROUP_TOKEN');
        
        if (empty($this->groupToken)) {
            throw new \Exception('JEB_INCUBATOR_GROUP_TOKEN not configured in .env file');
        }
    }

    /**
     * Make authenticated request to JEB API
     */
    private function makeRequest(string $endpoint): array
    {
        echo "Making request to: {$endpoint}\n";
        
        try {
            $response = Http::withHeaders([
                'X-Group-Authorization' => $this->groupToken,
                'Accept' => 'application/json',
            ])->timeout(30)->get($this->baseUrl . $endpoint);

            if (!$response->successful()) {
                throw new \Exception("API request failed: " . $response->status() . " - " . $response->body());
            }

            return $response->json();
        } catch (\Exception $e) {
            echo "Request failed: {$e->getMessage()}\n";
            return [];
        }
    }

    /**
     * Get all IDs for a specific entity type
     */
    private function getAllIds(string $entityType): array
    {
        echo "\n=== Getting all {$entityType} IDs ===\n";
        
        $response = $this->makeRequest("/{$entityType}");
        
        if (empty($response)) {
            echo "No data found for {$entityType}\n";
            return [];
        }

        $ids = [];
        // The API returns a direct array, not wrapped in a 'data' field
        if (is_array($response)) {
            foreach ($response as $item) {
                if (isset($item['id'])) {
                    $ids[] = $item['id'];
                }
            }
        }

        echo "Found " . count($ids) . " {$entityType} IDs: " . implode(', ', array_slice($ids, 0, 10)) . (count($ids) > 10 ? '...' : '') . "\n";
        return $ids;
    }

    /**
     * Get detailed data for a specific entity
     */
    private function getEntityData(string $entityType, int $id): ?array
    {
        $response = $this->makeRequest("/{$entityType}/{$id}");
        
        if (empty($response)) {
            echo "No data found for {$entityType} ID {$id}\n";
            return null;
        }

        // For individual entity requests, the response might be wrapped in 'data' or be direct
        if (isset($response['data'])) {
            return $response['data'];
        } else if (is_array($response) && isset($response['id'])) {
            return $response;
        }

        return null;
    }

    /**
     * Sync startups
     */
    private function syncStartups(): void
    {
        echo "\nSyncing Startups...\n";
        
        $ids = $this->getAllIds('startups');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('startups', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_startups')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'name' => $data['name'] ?? null,
                'legal_status' => $data['legal_status'] ?? null,
                'address' => $data['address'] ?? null,
                'email' => $data['email'] ?? null,
                'phone' => $data['phone'] ?? null,
                'sector' => $data['sector'] ?? null,
                'maturity' => $data['maturity'] ?? null,
                'website' => $data['website'] ?? null,
                'description' => $data['description'] ?? null,
                'social_media_url' => $data['social_media_url'] ?? null,
                'project_status' => $data['project_status'] ?? null,
                'needs' => $data['needs'] ?? null,
                'founders_data' => isset($data['founders']) ? json_encode($data['founders']) : null,
                'updated_at' => now(),
            ];

            if ($existing) {
                // Update existing record (preserve image_url)
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_startups')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated startup: {$data['name']} (ID: {$id})\n";
            } else {
                // Insert new record
                $syncData['created_at'] = now();
                DB::table('jeb_startups')->insert($syncData);
                $added++;
                echo "Added startup: {$data['name']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "Startups sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Sync investors
     */
    private function syncInvestors(): void
    {
        echo "\n💰 Syncing Investors...\n";
        
        $ids = $this->getAllIds('investors');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('investors', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_investors')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'name' => $data['name'] ?? null,
                'type' => $data['type'] ?? null,
                'website' => $data['website'] ?? null,
                'description' => $data['description'] ?? null,
                'sector_focus' => $data['sector_focus'] ?? null,
                'investment_range' => $data['investment_range'] ?? null,
                'contact_email' => $data['contact_email'] ?? null,
                'updated_at' => now(),
            ];

            if ($existing) {
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_investors')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated investor: {$data['name']} (ID: {$id})\n";
            } else {
                $syncData['created_at'] = now();
                DB::table('jeb_investors')->insert($syncData);
                $added++;
                echo "Added investor: {$data['name']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "Investors sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Sync partners
     */
    private function syncPartners(): void
    {
        echo "\n🤝 Syncing Partners...\n";
        
        $ids = $this->getAllIds('partners');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('partners', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_partners')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'name' => $data['name'] ?? null,
                'type' => $data['type'] ?? null,
                'website' => $data['website'] ?? null,
                'description' => $data['description'] ?? null,
                'services' => $data['services'] ?? null,
                'contact_email' => $data['contact_email'] ?? null,
                'updated_at' => now(),
            ];

            if ($existing) {
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_partners')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated partner: {$data['name']} (ID: {$id})\n";
            } else {
                $syncData['created_at'] = now();
                DB::table('jeb_partners')->insert($syncData);
                $added++;
                echo "Added partner: {$data['name']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "Partners sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Sync news
     */
    private function syncNews(): void
    {
        echo "\n📰 Syncing News...\n";
        
        $ids = $this->getAllIds('news');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('news', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_news')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'title' => $data['title'] ?? null,
                'summary' => $data['summary'] ?? null,
                'content' => $data['content'] ?? null,
                'author' => $data['author'] ?? null,
                'published_at' => isset($data['published_at']) ? $data['published_at'] : null,
                'category' => $data['category'] ?? null,
                'tags' => isset($data['tags']) ? json_encode($data['tags']) : null,
                'updated_at' => now(),
            ];

            if ($existing) {
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_news')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated news: {$data['title']} (ID: {$id})\n";
            } else {
                $syncData['created_at'] = now();
                DB::table('jeb_news')->insert($syncData);
                $added++;
                echo "Added news: {$data['title']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "News sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Sync events
     */
    private function syncEvents(): void
    {
        echo "\n📅 Syncing Events...\n";
        
        $ids = $this->getAllIds('events');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('events', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_events')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'name' => $data['name'] ?? null,
                'description' => $data['description'] ?? null,
                'event_date' => isset($data['dates']) ? $data['dates'] : null,
                'location' => $data['location'] ?? null,
                'event_type' => $data['event_type'] ?? null,
                'target_audience' => $data['target_audience'] ?? null,
                'registration_required' => isset($data['registration_required']) ? (bool)$data['registration_required'] : false,
                'contact_email' => $data['contact_email'] ?? null,
                'updated_at' => now(),
            ];

            if ($existing) {
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_events')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated event: {$data['name']} (ID: {$id})\n";
            } else {
                $syncData['created_at'] = now();
                DB::table('jeb_events')->insert($syncData);
                $added++;
                echo "Added event: {$data['name']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "Events sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Sync users
     */
    private function syncUsers(): void
    {
        echo "\n👥 Syncing Users...\n";
        
        $ids = $this->getAllIds('users');
        $processed = 0;
        $added = 0;
        $updated = 0;

        foreach ($ids as $id) {
            $data = $this->getEntityData('users', $id);
            if (!$data) continue;

            $existing = DB::table('jeb_users')->where('jeb_id', $id)->first();
            
            $syncData = [
                'jeb_id' => $id,
                'name' => $data['name'] ?? null,
                // DO NOT TOUCH firstname column - preserve existing values
                'email' => $data['email'] ?? null,
                'role' => $data['role'] ?? null,
                'phone' => $data['phone'] ?? null,
                'company' => $data['company'] ?? null,
                'position' => $data['position'] ?? null,
                'bio' => $data['bio'] ?? null,
                'updated_at' => now(),
            ];

            if ($existing) {
                $updateData = array_filter($syncData, function($value) {
                    return $value !== null;
                });
                
                DB::table('jeb_users')
                    ->where('jeb_id', $id)
                    ->update($updateData);
                $updated++;
                echo "Updated user: {$data['name']} (ID: {$id}) - firstname preserved\n";
            } else {
                $syncData['created_at'] = now();
                DB::table('jeb_users')->insert($syncData);
                $added++;
                echo "Added user: {$data['name']} (ID: {$id})\n";
            }
            
            $processed++;
        }

        echo "Users sync completed: {$processed} processed, {$added} added, {$updated} updated\n";
    }

    /**
     * Run full synchronization
     */
    public function run(): void
    {
        echo "🔄 Starting JEB API Full Synchronization\n";
        echo "================================\n";
        
        $startTime = microtime(true);

        try {
            $this->syncStartups();
            $this->syncInvestors();
            $this->syncPartners();
            $this->syncNews();
            $this->syncEvents();
            $this->syncUsers();
            
            $endTime = microtime(true);
            $duration = round($endTime - $startTime, 2);
            
            echo "\n✅ Full synchronization completed successfully in {$duration} seconds\n";
            
        } catch (\Exception $e) {
            echo "\n❌ Synchronization failed: {$e->getMessage()}\n";
            exit(1);
        }
    }
}

// Run the synchronization
try {
    $sync = new JebFullSync();
    $sync->run();
} catch (\Exception $e) {
    echo "Failed to initialize sync: {$e->getMessage()}\n";
    exit(1);
}
