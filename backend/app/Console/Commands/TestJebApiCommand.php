<?php

namespace App\Console\Commands;

use App\Services\JebApiService;
use Illuminate\Console\Command;

class TestJebApiCommand extends Command
{
    protected $signature = 'jeb:test-api';
    protected $description = 'Test JEB API connection and list available endpoints';

    private JebApiService $jebService;

    public function __construct(JebApiService $jebService)
    {
        parent::__construct();
        $this->jebService = $jebService;
    }

    public function handle()
    {
        $this->info('Testing JEB API connection...');
        
        $endpoints = [
            'startups' => '/startups',
            'investors' => '/investors',
            'partners' => '/partners',
            'news' => '/news',
            'events' => '/events',
            'users' => '/users'
        ];

        foreach ($endpoints as $name => $endpoint) {
            try {
                $this->info("Testing {$name} endpoint...");
                
                switch ($name) {
                    case 'startups':
                        $data = $this->jebService->getStartups();
                        break;
                    case 'investors':
                        $data = $this->jebService->getInvestors();
                        break;
                    case 'partners':
                        $data = $this->jebService->getPartners();
                        break;
                    case 'news':
                        $data = $this->jebService->getNews();
                        break;
                    case 'events':
                        $data = $this->jebService->getEvents();
                        break;
                    case 'users':
                        $data = $this->jebService->getUsers();
                        break;
                }

                if ($data) {
                    $items = $data['data'] ?? $data;
                    $count = is_array($items) ? count($items) : 0;
                    $this->info("✅ {$name}: {$count} items found");
                } else {
                    $this->warn("⚠️  {$name}: No data returned");
                }
                
            } catch (\Exception $e) {
                $this->error("❌ {$name}: " . $e->getMessage());
            }
        }

        $this->newLine();
        $this->info('API test completed. You can now run imports using:');
        $this->info('php artisan jeb:import-all');
        
        return Command::SUCCESS;
    }
}
