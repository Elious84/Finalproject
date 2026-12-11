<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class VerifySupabaseData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:verify-data {--detailed : Show detailed data samples}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Verify that all JEB API data has been properly synced to Supabase';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $detailed = $this->option('detailed');

        $this->info("🔍 Verifying JEB API data in Supabase database...\n");

        // Check each table
        $this->checkTable('jeb_startups', ['jeb_id', 'name', 'email', 'sector', 'website', 'founders_data'], $detailed);
        $this->checkTable('jeb_investors', ['jeb_id', 'name', 'email', 'investor_type', 'investment_focus'], $detailed);
        $this->checkTable('jeb_partners', ['jeb_id', 'name', 'email', 'partnership_type'], $detailed);
        $this->checkTable('jeb_news', ['jeb_id', 'title', 'category', 'startup_id', 'content'], $detailed);
        $this->checkTable('jeb_events', ['jeb_id', 'name', 'event_type', 'dates', 'target_audience'], $detailed);
        $this->checkTable('jeb_users', ['jeb_id', 'name', 'email', 'role', 'founder_id', 'investor_id'], $detailed);

        $this->info("\n✅ Data verification completed!");
    }

    private function checkTable(string $table, array $columns, bool $detailed = false)
    {
        try {
            $count = DB::table($table)->count();
            $this->info("📊 {$table}: {$count} records");

            if ($count > 0) {
                // Check for missing data in key columns
                $missingData = [];
                foreach ($columns as $column) {
                    if ($column === 'founders_data' || $column === 'content') {
                        continue; // Skip JSON/text columns
                    }

                    $nullCount = DB::table($table)->whereNull($column)->count();
                    if ($nullCount > 0) {
                        $missingData[] = "{$column}: {$nullCount} null values";
                    }
                }

                if (!empty($missingData)) {
                    $this->warn("   ⚠️  Missing data: " . implode(', ', $missingData));
                }

                if ($detailed && $count > 0) {
                    $sample = DB::table($table)->select($columns)->limit(3)->get();
                    $this->info("   📋 Sample data:");
                    foreach ($sample as $record) {
                        $this->line("      • " . collect($record)->map(function ($value, $key) {
                            if (is_null($value)) return "{$key}: NULL";
                            if (is_string($value) && strlen($value) > 50) {
                                return "{$key}: " . substr($value, 0, 47) . "...";
                            }
                            return "{$key}: {$value}";
                        })->implode(', '));
                    }
                }

                // Check last sync time
                $lastSync = DB::table($table)->whereNotNull('last_synced_at')->max('last_synced_at');
                if ($lastSync) {
                    $this->info("   🕒 Last sync: {$lastSync}");
                }
            } else {
                $this->error("   ❌ No data found in {$table}");
            }

        } catch (\Exception $e) {
            $this->error("   ❌ Error checking {$table}: " . $e->getMessage());
        }

        $this->line("");
    }
}
