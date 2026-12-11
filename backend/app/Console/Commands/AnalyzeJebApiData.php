<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\JebApiService;
use Illuminate\Support\Facades\Storage;

class AnalyzeJebApiData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:analyze-data {type? : Type to analyze (all, startups, investors, partners, news, events, users)} {--detailed : Show detailed information for each item} {--save : Save results to file} {--limit=5 : Limit number of detailed items to show}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Analyze and display detailed information from all JEB API endpoints';

    private JebApiService $jebApiService;
    private array $analysisResults = [];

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
        $type = $this->argument('type') ?? 'all';
        $detailed = $this->option('detailed');
        $save = $this->option('save');
        $limit = (int)$this->option('limit');

        $this->info("Analyzing JEB API data for type: {$type}");
        $this->info("Detailed mode: " . ($detailed ? 'ON' : 'OFF'));
        $this->newLine();

        switch ($type) {
            case 'all':
                $this->analyzeAllData($detailed, $limit);
                break;
            case 'startups':
                $this->analyzeStartups($detailed, $limit);
                break;
            case 'investors':
                $this->analyzeInvestors($detailed, $limit);
                break;
            case 'partners':
                $this->analyzePartners($detailed, $limit);
                break;
            case 'news':
                $this->analyzeNews($detailed, $limit);
                break;
            case 'events':
                $this->analyzeEvents($detailed, $limit);
                break;
            case 'users':
                $this->analyzeUsers($detailed, $limit);
                break;
            default:
                $this->error("Invalid type: {$type}. Available types: all, startups, investors, partners, news, events, users");
                return 1;
        }

        if ($save) {
            $this->saveResults();
        }

        $this->displaySummary();
        return 0;
    }

    private function analyzeAllData(bool $detailed, int $limit)
    {
        $this->analyzeStartups($detailed, $limit);
        $this->analyzeInvestors($detailed, $limit);
        $this->analyzePartners($detailed, $limit);
        $this->analyzeNews($detailed, $limit);
        $this->analyzeEvents($detailed, $limit);
        $this->analyzeUsers($detailed, $limit);
    }

    private function analyzeStartups(bool $detailed, int $limit)
    {
        $this->info('🏢 ANALYZING STARTUPS...');

        $startups = $this->jebApiService->getStartups();
        if (!$startups) {
            $this->error('Failed to fetch startups');
            return;
        }

        $this->analysisResults['startups'] = [
            'count' => count($startups),
            'structure' => !empty($startups) ? array_keys($startups[0]) : [],
            'detailed_items' => []
        ];

        $this->line("Total startups: " . count($startups));
        if (!empty($startups)) {
            $this->line("Structure: " . implode(', ', array_keys($startups[0])));
        }

        if ($detailed) {
            $this->line("\n📋 DETAILED STARTUP ANALYSIS:");
            $itemsToAnalyze = array_slice($startups, 0, $limit);

            foreach ($itemsToAnalyze as $startup) {
                $detailedStartup = $this->jebApiService->getStartup($startup['id']);
                if ($detailedStartup) {
                    $this->analysisResults['startups']['detailed_items'][] = $detailedStartup;
                    $this->displayStartupDetails($detailedStartup);
                }
            }
        }
        $this->newLine();
    }

    private function analyzeInvestors(bool $detailed, int $limit)
    {
        $this->info('💰 ANALYZING INVESTORS...');

        $investors = $this->jebApiService->getInvestors();
        if (!$investors) {
            $this->error('Failed to fetch investors');
            return;
        }

        $this->analysisResults['investors'] = [
            'count' => count($investors),
            'structure' => !empty($investors) ? array_keys($investors[0]) : [],
            'detailed_items' => []
        ];

        $this->line("Total investors: " . count($investors));
        if (!empty($investors)) {
            $this->line("Structure: " . implode(', ', array_keys($investors[0])));
        }

        if ($detailed) {
            $this->line("\n📋 DETAILED INVESTOR ANALYSIS:");
            $itemsToAnalyze = array_slice($investors, 0, $limit);

            foreach ($itemsToAnalyze as $investor) {
                $detailedInvestor = $this->jebApiService->getInvestor($investor['id']);
                if ($detailedInvestor) {
                    $this->analysisResults['investors']['detailed_items'][] = $detailedInvestor;
                    $this->displayInvestorDetails($detailedInvestor);
                }
            }
        }
        $this->newLine();
    }

    private function analyzePartners(bool $detailed, int $limit)
    {
        $this->info('🤝 ANALYZING PARTNERS...');

        // Note: Partners endpoint might not be available, let's try
        try {
            $partners = $this->jebApiService->getPartners();
            if (!$partners) {
                $this->warn('Partners endpoint not available or returned no data');
                return;
            }

            $this->analysisResults['partners'] = [
                'count' => count($partners),
                'structure' => !empty($partners) ? array_keys($partners[0]) : [],
                'detailed_items' => []
            ];

            $this->line("Total partners: " . count($partners));
            if (!empty($partners)) {
                $this->line("Structure: " . implode(', ', array_keys($partners[0])));
            }

            if ($detailed) {
                $this->line("\n📋 DETAILED PARTNER ANALYSIS:");
                $itemsToAnalyze = array_slice($partners, 0, $limit);

                foreach ($itemsToAnalyze as $partner) {
                    $detailedPartner = $this->jebApiService->getPartner($partner['id']);
                    if ($detailedPartner) {
                        $this->analysisResults['partners']['detailed_items'][] = $detailedPartner;
                        $this->displayPartnerDetails($detailedPartner);
                    }
                }
            }
        } catch (\Exception $e) {
            $this->warn('Partners endpoint not available: ' . $e->getMessage());
        }
        $this->newLine();
    }

    private function analyzeNews(bool $detailed, int $limit)
    {
        $this->info('📰 ANALYZING NEWS...');

        $news = $this->jebApiService->getNews();
        if (!$news) {
            $this->error('Failed to fetch news');
            return;
        }

        $this->analysisResults['news'] = [
            'count' => count($news),
            'structure' => !empty($news) ? array_keys($news[0]) : [],
            'detailed_items' => []
        ];

        $this->line("Total news items: " . count($news));
        if (!empty($news)) {
            $this->line("Structure: " . implode(', ', array_keys($news[0])));
        }

        if ($detailed) {
            $this->line("\n📋 DETAILED NEWS ANALYSIS:");
            $itemsToAnalyze = array_slice($news, 0, $limit);

            foreach ($itemsToAnalyze as $newsItem) {
                $detailedNews = $this->jebApiService->getNewsItem($newsItem['id']);
                if ($detailedNews) {
                    $this->analysisResults['news']['detailed_items'][] = $detailedNews;
                    $this->displayNewsDetails($detailedNews);
                }
            }
        }
        $this->newLine();
    }

    private function analyzeEvents(bool $detailed, int $limit)
    {
        $this->info('📅 ANALYZING EVENTS...');

        $events = $this->jebApiService->getEvents();
        if (!$events) {
            $this->error('Failed to fetch events');
            return;
        }

        $this->analysisResults['events'] = [
            'count' => count($events),
            'structure' => !empty($events) ? array_keys($events[0]) : [],
            'detailed_items' => []
        ];

        $this->line("Total events: " . count($events));
        if (!empty($events)) {
            $this->line("Structure: " . implode(', ', array_keys($events[0])));
        }

        if ($detailed) {
            $this->line("\n📋 DETAILED EVENT ANALYSIS:");
            $itemsToAnalyze = array_slice($events, 0, $limit);

            foreach ($itemsToAnalyze as $event) {
                $detailedEvent = $this->jebApiService->getEvent($event['id']);
                if ($detailedEvent) {
                    $this->analysisResults['events']['detailed_items'][] = $detailedEvent;
                    $this->displayEventDetails($detailedEvent);
                }
            }
        }
        $this->newLine();
    }

    private function analyzeUsers(bool $detailed, int $limit)
    {
        $this->info('👥 ANALYZING USERS...');

        $users = $this->jebApiService->getUsers();
        if (!$users) {
            $this->error('Failed to fetch users');
            return;
        }

        $this->analysisResults['users'] = [
            'count' => count($users),
            'structure' => !empty($users) ? array_keys($users[0]) : [],
            'detailed_items' => [],
            'emails' => []
        ];

        $this->line("Total users: " . count($users));
        if (!empty($users)) {
            $this->line("Structure: " . implode(', ', array_keys($users[0])));
        }

        // Collect all emails
        $emails = [];
        foreach ($users as $user) {
            if (!empty($user['email'])) {
                $emails[] = $user['email'];
            }
        }
        $this->analysisResults['users']['emails'] = $emails;

        if ($detailed) {
            $this->line("\n📋 DETAILED USER ANALYSIS:");
            $itemsToAnalyze = array_slice($users, 0, $limit);

            foreach ($itemsToAnalyze as $user) {
                $detailedUser = $this->jebApiService->getUser($user['id']);
                if ($detailedUser) {
                    $this->analysisResults['users']['detailed_items'][] = $detailedUser;
                    $this->displayUserDetails($detailedUser);
                }

                // Also test getUserByEmail if email exists
                if (!empty($user['email'])) {
                    $userByEmail = $this->jebApiService->getUserByEmail($user['email']);
                    if ($userByEmail) {
                        $this->line("✅ Email lookup successful for: " . $user['email']);
                    }
                }
            }

            // Show sample emails
            $this->line("\n📧 USER EMAILS (sample):");
            $sampleEmails = array_slice($emails, 0, 10);
            foreach ($sampleEmails as $email) {
                $this->line("  • {$email}");
            }
            if (count($emails) > 10) {
                $this->line("  ... and " . (count($emails) - 10) . " more");
            }
        }
        $this->newLine();
    }

    private function displayStartupDetails(array $startup)
    {
        $this->line("──────────────────────────────────────");
        $this->line("🏢 STARTUP: " . ($startup['name'] ?? 'Unknown'));
        $this->line("ID: " . ($startup['id'] ?? 'N/A'));
        $this->line("Legal Status: " . ($startup['legal_status'] ?? 'N/A'));
        $this->line("Sector: " . ($startup['sector'] ?? 'N/A'));
        $this->line("Maturity: " . ($startup['maturity'] ?? 'N/A'));
        $this->line("Email: " . ($startup['email'] ?? 'N/A'));
        $this->line("Website: " . ($startup['website_url'] ?? 'N/A'));

        if (isset($startup['founders']) && is_array($startup['founders'])) {
            $this->line("Founders:");
            foreach ($startup['founders'] as $founder) {
                $this->line("  • " . ($founder['name'] ?? 'Unknown') . " (ID: " . ($founder['id'] ?? 'N/A') . ")");
            }
        }
        $this->newLine();
    }

    private function displayInvestorDetails(array $investor)
    {
        $this->line("──────────────────────────────────────");
        $this->line("💰 INVESTOR: " . ($investor['name'] ?? 'Unknown'));
        $this->line("ID: " . ($investor['id'] ?? 'N/A'));
        $this->line("Type: " . ($investor['investor_type'] ?? 'N/A'));
        $this->line("Investment Focus: " . ($investor['investment_focus'] ?? 'N/A'));
        $this->line("Email: " . ($investor['email'] ?? 'N/A'));
        $this->line("Legal Status: " . ($investor['legal_status'] ?? 'N/A'));
        $this->newLine();
    }

    private function displayPartnerDetails(array $partner)
    {
        $this->line("──────────────────────────────────────");
        $this->line("🤝 PARTNER: " . ($partner['name'] ?? 'Unknown'));
        $this->line("ID: " . ($partner['id'] ?? 'N/A'));
        $this->line("Email: " . ($partner['email'] ?? 'N/A'));
        $this->newLine();
    }

    private function displayNewsDetails(array $news)
    {
        $this->line("──────────────────────────────────────");
        $this->line("📰 NEWS: " . ($news['title'] ?? 'Unknown'));
        $this->line("ID: " . ($news['id'] ?? 'N/A'));
        $this->line("Category: " . ($news['category'] ?? 'N/A'));
        $this->line("Date: " . ($news['news_date'] ?? 'N/A'));
        $this->line("Location: " . ($news['location'] ?? 'N/A'));
        $this->line("Startup ID: " . ($news['startup_id'] ?? 'N/A'));
        $this->newLine();
    }

    private function displayEventDetails(array $event)
    {
        $this->line("──────────────────────────────────────");
        $this->line("📅 EVENT: " . ($event['name'] ?? 'Unknown'));
        $this->line("ID: " . ($event['id'] ?? 'N/A'));
        $this->line("Type: " . ($event['event_type'] ?? 'N/A'));
        $this->line("Dates: " . ($event['dates'] ?? 'N/A'));
        $this->line("Location: " . ($event['location'] ?? 'N/A'));
        $this->line("Target Audience: " . ($event['target_audience'] ?? 'N/A'));
        $this->newLine();
    }

    private function displayUserDetails(array $user)
    {
        $this->line("──────────────────────────────────────");
        $this->line("👤 USER: " . ($user['name'] ?? 'Unknown'));
        $this->line("ID: " . ($user['id'] ?? 'N/A'));
        $this->line("Email: " . ($user['email'] ?? 'N/A'));
        $this->line("Role: " . ($user['role'] ?? 'N/A'));
        $this->line("Founder ID: " . ($user['founder_id'] ?? 'N/A'));
        $this->line("Investor ID: " . ($user['investor_id'] ?? 'N/A'));
        $this->newLine();
    }

    private function saveResults()
    {
        $filename = 'jeb_api_analysis_' . date('Y-m-d_H-i-s') . '.json';
        $content = json_encode($this->analysisResults, JSON_PRETTY_PRINT);

        Storage::disk('local')->put($filename, $content);
        $this->info("Results saved to: storage/app/{$filename}");
    }

    private function displaySummary()
    {
        $this->info('═══════════════════════════════════════');
        $this->info('📊 ANALYSIS SUMMARY');
        $this->info('═══════════════════════════════════════');

        foreach ($this->analysisResults as $type => $data) {
            $this->line(sprintf(
                '%-12s: %d items',
                ucfirst($type),
                $data['count']
            ));
        }

        if (isset($this->analysisResults['users']['emails'])) {
            $this->line(sprintf(
                '%-12s: %d unique emails',
                'User Emails',
                count($this->analysisResults['users']['emails'])
            ));
        }
    }
}
