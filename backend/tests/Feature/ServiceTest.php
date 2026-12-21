<?php

namespace Tests\Feature;

use App\Services\JebApiService;
use App\Services\JebCacheService;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ServiceTest extends TestCase
{
    public static function jebResources(): iterable
    {
        yield 'startups' => ['startups', 'getStartups', 'getStartup'];
        yield 'investors' => ['investors', 'getInvestors', 'getInvestor'];
        yield 'partners' => ['partners', 'getPartners', 'getPartner'];
        yield 'news' => ['news', 'getNews', 'getNewsItem'];
        yield 'events' => ['events', 'getEvents', 'getEvent'];
        yield 'users' => ['users', 'getUsers', 'getUser'];
    }

    #[DataProvider('jebResources')]
    public function test_jeb_client_distinguishes_records_from_upstream_failures(
        string $resource, string $list, string $detail
    ): void {
        config(['services.jeb.group_token' => 'test-only']);
        $item = ['id' => 7, 'name' => 'Example'];
        $url = "https://api.jeb-incubator.com/{$resource}";
        Http::fake([
            $url => Http::sequence()->push([$item])->pushStatus(503),
            "$url/7" => Http::response($item),
            "$url/9" => Http::response(null, 404),
        ]);

        $service = app(JebApiService::class);
        $this->assertSame([$item], $service->$list());
        $this->assertSame($item, $service->$detail(7));
        $this->assertNull($service->$detail(9));
        $this->assertNull($service->$list());
        Http::assertSentCount(4);
    }

    public function test_forgetting_the_default_catalog_keeps_filtered_results_and_news_intact(): void
    {
        $default = ['skip' => 0, 'limit' => 100];
        $filtered = $default + ['sector' => 'EdTech'];
        $this->assertTrue(JebCacheService::put('startups', $default, ['A', 'B']));
        $this->assertTrue(JebCacheService::put('startups', $filtered, ['B']));
        $this->assertTrue(JebCacheService::put('news', [], ['Article']));
        $this->assertTrue(JebCacheService::forget('startups', $default));
        $this->assertNull(JebCacheService::get('startups', $default));
        $this->assertSame(['B'], JebCacheService::get('startups', $filtered));
        $this->assertSame(['Article'], JebCacheService::get('news'));
    }
}
