<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class GenerateDataReport extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'jeb:data-report {--format=table : Output format (table|json)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate comprehensive report of all JEB data in Supabase';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $format = $this->option('format');

        $this->info("📊 JEB API Data Report - Supabase Database Status\n");
        $this->info("Generated: " . now()->format('Y-m-d H:i:s'));
        $this->info("=" . str_repeat("=", 60));

        // Summary statistics
        $this->generateSummary();

        // Detailed coverage report
        $this->generateCoverageReport();

        // Data quality assessment
        $this->generateDataQualityReport();

        $this->info("\n✅ Report generation completed!");
    }

    private function generateSummary()
    {
        $this->info("\n📈 DATA SUMMARY");
        $this->info("-" . str_repeat("-", 40));

        $tables = [
            'jeb_startups' => 'Startups',
            'jeb_investors' => 'Investors',
            'jeb_partners' => 'Partners',
            'jeb_news' => 'News Articles',
            'jeb_events' => 'Events',
            'jeb_users' => 'Users'
        ];

        $totalRecords = 0;
        foreach ($tables as $table => $label) {
            $count = DB::table($table)->count();
            $totalRecords += $count;
            $lastSync = DB::table($table)->max('last_synced_at');
            $this->info(sprintf("%-15s: %3d records (Last sync: %s)", $label, $count, $lastSync ? substr($lastSync, 0, 16) : 'Never'));
        }

        $this->info(sprintf("%-15s: %3d records", "TOTAL", $totalRecords));
    }

    private function generateCoverageReport()
    {
        $this->info("\n🎯 DATA COVERAGE ANALYSIS");
        $this->info("-" . str_repeat("-", 40));

        // Startups coverage
        $this->info("\n🏢 STARTUPS COVERAGE:");
        $startupStats = [
            'Total startups' => DB::table('jeb_startups')->count(),
            'With websites' => DB::table('jeb_startups')->whereNotNull('website')->count(),
            'With descriptions' => DB::table('jeb_startups')->whereNotNull('description')->count(),
            'With founders data' => DB::table('jeb_startups')->whereRaw("founders_data::text != '[]'")->whereNotNull('founders_data')->count(),
            'With social media' => DB::table('jeb_startups')->whereNotNull('social_media_url')->count(),
        ];

        foreach ($startupStats as $metric => $count) {
            $percentage = $startupStats['Total startups'] > 0 ? round(($count / $startupStats['Total startups']) * 100, 1) : 0;
            $this->info(sprintf("  %-20s: %3d (%s%%)", $metric, $count, $percentage));
        }

        // Users coverage
        $this->info("\n👥 USERS COVERAGE:");
        $userStats = [
            'Total users' => DB::table('jeb_users')->count(),
            'With emails' => DB::table('jeb_users')->whereNotNull('email')->count(),
            'Admin users' => DB::table('jeb_users')->where('role', 'admin')->count(),
            'Investor users' => DB::table('jeb_users')->where('role', 'investor')->count(),
            'Founder users' => DB::table('jeb_users')->where('role', 'founder')->count(),
        ];

        foreach ($userStats as $metric => $count) {
            $percentage = $userStats['Total users'] > 0 ? round(($count / $userStats['Total users']) * 100, 1) : 0;
            $this->info(sprintf("  %-20s: %3d (%s%%)", $metric, $count, $percentage));
        }
    }

    private function generateDataQualityReport()
    {
        $this->info("\n✅ DATA QUALITY ASSESSMENT");
        $this->info("-" . str_repeat("-", 40));

        // Check for missing critical data
        $qualityIssues = [];

        // Startups without emails
        $startupsNoEmail = DB::table('jeb_startups')->whereNull('email')->count();
        if ($startupsNoEmail > 0) {
            $qualityIssues[] = "Startups without email: {$startupsNoEmail}";
        }

        // Investors without emails
        $investorsNoEmail = DB::table('jeb_investors')->whereNull('email')->count();
        if ($investorsNoEmail > 0) {
            $qualityIssues[] = "Investors without email: {$investorsNoEmail}";
        }

        // News without titles
        $newsNoTitle = DB::table('jeb_news')->whereNull('title')->count();
        if ($newsNoTitle > 0) {
            $qualityIssues[] = "News without title: {$newsNoTitle}";
        }

        // Events without names
        $eventsNoName = DB::table('jeb_events')->whereNull('name')->count();
        if ($eventsNoName > 0) {
            $qualityIssues[] = "Events without name: {$eventsNoName}";
        }

        if (empty($qualityIssues)) {
            $this->info("✅ No critical data quality issues found!");
        } else {
            $this->warn("⚠️  Data quality issues:");
            foreach ($qualityIssues as $issue) {
                $this->warn("  • {$issue}");
            }
        }

        // Show sync status
        $this->info("\n🔄 SYNC STATUS:");
        $oldestSync = DB::select("
            SELECT table_name, max_sync
            FROM (
                SELECT 'startups' as table_name, MAX(last_synced_at) as max_sync FROM jeb_startups
                UNION ALL
                SELECT 'investors' as table_name, MAX(last_synced_at) as max_sync FROM jeb_investors
                UNION ALL
                SELECT 'partners' as table_name, MAX(last_synced_at) as max_sync FROM jeb_partners
                UNION ALL
                SELECT 'news' as table_name, MAX(last_synced_at) as max_sync FROM jeb_news
                UNION ALL
                SELECT 'events' as table_name, MAX(last_synced_at) as max_sync FROM jeb_events
                UNION ALL
                SELECT 'users' as table_name, MAX(last_synced_at) as max_sync FROM jeb_users
            ) syncs
            ORDER BY max_sync ASC
        ");

        foreach ($oldestSync as $sync) {
            $age = now()->diffInMinutes($sync->max_sync);
            $status = $age < 60 ? '🟢 Fresh' : ($age < 1440 ? '🟡 Recent' : '🔴 Stale');
            $this->info("  {$sync->table_name}: {$status} ({$age}min ago)");
        }
    }
}
