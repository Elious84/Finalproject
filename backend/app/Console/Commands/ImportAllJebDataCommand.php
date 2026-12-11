<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class ImportAllJebDataCommand extends Command
{
    protected $signature = 'jeb:import-all {--skip-partners : Skip partners import}';
    protected $description = 'Import all data from JEB API (startups, investors, news, events, users, partners)';

    public function handle()
    {
        $this->info('Starting complete JEB data import...');
        $this->newLine();

        $commands = [
            'startups' => 'jeb:import-startups',
            'investors' => 'jeb:import-investors', 
            'partners' => 'jeb:import-partners',
            'news' => 'jeb:import-news',
            'events' => 'jeb:import-events',
            'users' => 'jeb:import-users',
        ];

        if ($this->option('skip-partners')) {
            unset($commands['partners']);
        }

        $results = [];
        $totalStart = now();

        foreach ($commands as $type => $command) {
            $this->info("=== Importing {$type}... ===");
            $start = now();
            
            $result = $this->call($command);
            
            $duration = $start->diffInSeconds(now());
            $results[$type] = [
                'result' => $result,
                'duration' => $duration
            ];
            
            if ($result === Command::SUCCESS) {
                $this->info("✅ {$type} import completed successfully in {$duration}s");
            } else {
                $this->error("❌ {$type} import failed in {$duration}s");
            }
            
            $this->newLine();
        }

        $totalDuration = $totalStart->diffInSeconds(now());
        
        $this->info('=== IMPORT SUMMARY ===');
        $this->table(
            ['Entity', 'Status', 'Duration'],
            collect($results)->map(function ($data, $type) {
                return [
                    $type,
                    $data['result'] === Command::SUCCESS ? '✅ Success' : '❌ Failed',
                    $data['duration'] . 's'
                ];
            })->toArray()
        );
        
        $this->info("Total import time: {$totalDuration}s");

        $failedImports = collect($results)->filter(fn($data) => $data['result'] !== Command::SUCCESS);
        
        if ($failedImports->isEmpty()) {
            $this->info('🎉 All imports completed successfully!');
            return Command::SUCCESS;
        } else {
            $this->error('Some imports failed. Check logs for details.');
            return Command::FAILURE;
        }
    }
}
