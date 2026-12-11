<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Artisan;

class ServeWithSync extends Command
{
    protected $signature = 'serve:sync {--host=localhost} {--port=8000}';
    protected $description = 'Start the Laravel server after syncing JEB data';

    public function handle()
    {
        $this->info('Starting server with JEB sync...');

        // Run JEB sync first
        $this->info('📥 Syncing JEB data...');
        Artisan::call('jeb:sync');
        $this->info(Artisan::output());

        // Start the server
        $host = $this->option('host');
        $port = $this->option('port');

        $this->info("🌐 Starting Laravel server on {$host}:{$port}");

        Artisan::call('serve', [
            '--host' => $host,
            '--port' => $port,
        ]);

        return Command::SUCCESS;
    }
}
