<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class JebSyncServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Create a log file to track sync execution
        $logFile = storage_path('logs/jeb_auto_sync.log');
        file_put_contents($logFile, date('Y-m-d H:i:s') . " - JebSyncServiceProvider boot() called\n", FILE_APPEND);

        // Only run sync if enabled in environment
        if (env('JEB_AUTO_SYNC', false)) {
            file_put_contents($logFile, date('Y-m-d H:i:s') . " - JEB_AUTO_SYNC is enabled, starting sync scripts\n", FILE_APPEND);

            $this->runSyncScript('sync_startups.php');
            $this->runSyncScript('sync_news.php');
            $this->runSyncScript('sync_users.php');
            $this->runSyncScript('sync_investors.php');
            $this->runSyncScript('sync_partners.php');
            $this->runSyncScript('sync_events.php');

            file_put_contents($logFile, date('Y-m-d H:i:s') . " - All sync scripts started in background\n", FILE_APPEND);
        } else {
            file_put_contents($logFile, date('Y-m-d H:i:s') . " - JEB_AUTO_SYNC is disabled, skipping sync\n", FILE_APPEND);
        }
    }

    /**
     * Execute a sync script in the background
     */
    private function runSyncScript(string $scriptName): void
    {
        $scriptPath = base_path($scriptName);
        $logFile = storage_path('logs/jeb_auto_sync.log');

        if (file_exists($scriptPath)) {
            // Run the script in background
            $command = "php {$scriptPath} > /dev/null 2>&1 &";
            exec($command);
            file_put_contents($logFile, date('Y-m-d H:i:s') . " - Started {$scriptName} in background\n", FILE_APPEND);
        } else {
            file_put_contents($logFile, date('Y-m-d H:i:s') . " - Script {$scriptName} not found at {$scriptPath}\n", FILE_APPEND);
        }
    }
}
