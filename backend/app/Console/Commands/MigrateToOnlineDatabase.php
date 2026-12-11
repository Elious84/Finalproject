<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Artisan;
use App\Models\JebStartup;
use App\Models\JebInvestor;
use App\Models\JebPartner;
use App\Models\JebNews;
use App\Models\JebEvent;
use App\Models\JebUser;
use App\Models\JebSyncLog;

class MigrateToOnlineDatabase extends Command
{
    protected $signature = 'db:migrate-online {--test-connection} {--export-sql} {--fresh-sync}';
    protected $description = 'Migrate local SQLite data to online database';

    public function handle()
    {
        if ($this->option('test-connection')) {
            return $this->testConnection();
        }

        if ($this->option('export-sql')) {
            return $this->exportToSQL();
        }

        if ($this->option('fresh-sync')) {
            return $this->freshSyncFromAPI();
        }

        $this->info('Database Migration Helper');
        $this->info('================================');

        $action = $this->choice(
            'What would you like to do?',
            [
                'test' => 'Test online database connection',
                'export' => 'Export current data to SQL file',
                'sync' => 'Fresh sync from JEB API to online DB',
                'migrate' => 'Run migrations on online DB',
                'status' => 'Show current database status'
            ],
            'status'
        );

        return match($action) {
            'test' => $this->testConnection(),
            'export' => $this->exportToSQL(),
            'sync' => $this->freshSyncFromAPI(),
            'migrate' => $this->runMigrations(),
            'status' => $this->showStatus(),
            default => $this->showStatus()
        };
    }

    private function testConnection()
    {
        $this->info('🔍 Testing database connection...');

        try {
            $connection = config('database.default');
            $this->info("Current connection: {$connection}");

            DB::connection()->getPdo();
            $this->info('✅ Database connection successful!');

            // Test basic query
            $result = DB::select('SELECT 1 as test');
            $this->info('✅ Database query test successful!');

            // Show database info
            $driver = DB::connection()->getDriverName();
            $this->info("Database driver: {$driver}");

            return 0;
        } catch (\Exception $e) {
            $this->error('❌ Database connection failed!');
            $this->error($e->getMessage());
            return 1;
        }
    }

    private function exportToSQL()
    {
        $this->info('📦 Exporting current data to SQL file...');

        $filename = storage_path('app/database_export_' . date('Y_m_d_H_i_s') . '.sql');
        $sql = '';

        // Export each table
        $tables = ['jeb_startups', 'jeb_investors', 'jeb_partners', 'jeb_news', 'jeb_events', 'jeb_users', 'jeb_sync_logs'];

        foreach ($tables as $table) {
            $this->info("Exporting {$table}...");
            $records = DB::table($table)->get();

            foreach ($records as $record) {
                $columns = array_keys((array)$record);
                $values = array_map(function($value) {
                    return is_null($value) ? 'NULL' : "'" . addslashes($value) . "'";
                }, array_values((array)$record));

                $sql .= "INSERT INTO {$table} (" . implode(', ', $columns) . ") VALUES (" . implode(', ', $values) . ");\n";
            }
            $sql .= "\n";
        }

        file_put_contents($filename, $sql);
        $this->info("✅ Data exported to: {$filename}");
        $this->info("File size: " . round(filesize($filename) / 1024, 2) . " KB");

        return 0;
    }

    private function freshSyncFromAPI()
    {
        $this->info('🔄 Starting fresh sync from JEB API to online database...');

        if (!$this->confirm('This will sync all data from JEB API to your current database. Continue?')) {
            return 0;
        }

        // Run migrations first
        $this->info('🔧 Running migrations...');
        Artisan::call('migrate', ['--force' => true]);
        $this->info(Artisan::output());

        // Sync all data
        $this->info('📥 Syncing all data from JEB API...');
        Artisan::call('jeb:sync', ['type' => 'all']);
        $this->info(Artisan::output());

        $this->info('✅ Fresh sync completed!');
        return 0;
    }

    private function runMigrations()
    {
        $this->info('🔧 Running migrations on online database...');

        if (!$this->confirm('This will run all migrations on your current database. Continue?')) {
            return 0;
        }

        Artisan::call('migrate', ['--force' => true]);
        $this->info(Artisan::output());

        $this->info('✅ Migrations completed!');
        return 0;
    }

    private function showStatus()
    {
        $this->info('📊 Current Database Status');
        $this->info('==========================');

        try {
            $connection = config('database.default');
            $driver = DB::connection()->getDriverName();

            $this->info("Connection: {$connection}");
            $this->info("Driver: {$driver}");

            if ($connection === 'sqlite') {
                $dbPath = config('database.connections.sqlite.database');
                $size = file_exists($dbPath) ? round(filesize($dbPath) / 1024, 2) . ' KB' : 'N/A';
                $this->info("Database file: {$dbPath}");
                $this->info("File size: {$size}");
            } else {
                $host = config("database.connections.{$connection}.host");
                $database = config("database.connections.{$connection}.database");
                $this->info("Host: {$host}");
                $this->info("Database: {$database}");
            }

            // Show record counts
            $this->newLine();
            $this->info('📈 Record Counts:');
            $this->table(
                ['Entity', 'Count'],
                [
                    ['Startups', JebStartup::count()],
                    ['Investors', JebInvestor::count()],
                    ['Partners', JebPartner::count()],
                    ['News', JebNews::count()],
                    ['Events', JebEvent::count()],
                    ['Users', JebUser::count()],
                    ['Sync Logs', JebSyncLog::count()]
                ]
            );

        } catch (\Exception $e) {
            $this->error('❌ Could not connect to database!');
            $this->error($e->getMessage());
        }

        return 0;
    }
}
