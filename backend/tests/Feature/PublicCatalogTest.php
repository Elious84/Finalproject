<?php

namespace Tests\Feature;

use Database\Seeders\DemoDataSeeder;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\DatabaseTestCase;

class PublicCatalogTest extends DatabaseTestCase
{
    public static function resources(): iterable
    {
        foreach (['startups', 'investors', 'partners', 'news', 'events', 'users'] as $resource) {
            yield $resource => [$resource];
        }
    }

    #[DataProvider('resources')]
    public function test_public_list_and_detail_agree_and_missing_records_return_404(string $resource): void
    {
        $this->user();
        $this->seed(DemoDataSeeder::class);
        $path = "/api/jeb/{$resource}";
        $list = $this->getJson($path.'?limit=1')->assertOk();
        $items = $list->json($resource === 'startups' ? 'data' : null);
        $this->assertCount(1, $items);
        $item = $items[0];
        $key = $resource === 'news' ? $item['id'] : $item['jeb_id'];
        $detail = $this->getJson("$path/$key")->assertOk()
            ->assertJsonPath('id', $item['id'])
            ->assertJsonPath('jeb_id', $item['jeb_id'])
            ->assertJsonMissingPath('password');
        $field = $resource === 'news' ? 'title' : 'name';
        $detail->assertJsonPath($field, $item[$field]);
        $this->getJson("$path/999999")->assertNotFound();
        if ($resource === 'users') {
            $this->assertArrayNotHasKey('password', $item);
            $this->getJson("$path/email/".$item['email'])->assertOk()
                ->assertJsonPath('id', $item['id'])->assertJsonMissingPath('password');
            $this->getJson("$path/email/unknown@example.test")->assertNotFound();
        }
    }

    public function test_rerunning_demo_seed_does_not_duplicate_startups_or_overwrite_an_edit(): void
    {
        $this->seed(DemoDataSeeder::class);
        $admin = $this->user('admin');
        $this->withToken($admin->createToken('demo')->plainTextToken)
            ->putJson('/api/jeb/startups/1', ['name' => 'Renamed', 'legalStatus' => 'SASU'])->assertOk();

        $this->seed(DemoDataSeeder::class);
        $this->assertDatabaseCount('jeb_startups', 10);
        $this->getJson('/api/jeb/startups/1')->assertOk()
            ->assertJsonPath('name', 'Renamed')->assertJsonPath('legal_status', 'SASU');
        $this->getJson('/api/jeb/startups?search=Renamed')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.jeb_id', 1);
    }
}
