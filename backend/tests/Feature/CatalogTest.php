<?php

namespace Tests\Feature;

use App\Models\JebStartup;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Group;
use Random\Engine\Mt19937;
use Random\Randomizer;
use Tests\DatabaseTestCase;

class CatalogTest extends DatabaseTestCase
{
    private const URL = '/api/jeb/startups';

    #[Group('pbt')]
    public function test_generated_sector_and_maturity_filters_return_exactly_the_matching_startups(): void
    {
        $random = new Randomizer(new Mt19937(1801));
        $sectors = ['Energy', 'FinTech', 'EdTech', 'HealthTech', 'Mobility'];
        $stages = ['Seed', 'Series A', 'Pre-seed'];
        $catalog = [];
        for ($id = 1; $id <= 60; $id++) {
            $catalog[] = [
                'jeb_id' => $id, 'name' => "Startup $id",
                'sector' => $random->shuffleArray($sectors)[0],
                'maturity' => $random->shuffleArray($stages)[0],
            ];
        }
        DB::table('jeb_startups')->insert($catalog);

        for ($i = 0; $i < 100; $i++) {
            $selected = array_slice($random->shuffleArray($sectors), 0, $random->getInt(1, count($sectors)));
            $maturity = array_slice($random->shuffleArray($stages), 0, $random->getInt(0, count($stages)));
            $query = http_build_query(['sector' => implode(',', $selected), 'maturity' => implode(',', $maturity)]);
            $expected = array_filter($catalog, fn ($row) => in_array($row['sector'], $selected, true)
                && (!$maturity || in_array($row['maturity'], $maturity, true)));
            $rows = $this->getJson(self::URL.'?'.$query)->assertOk()->json('data');
            $this->assertEqualsCanonicalizing(array_column($expected, 'jeb_id'), array_column($rows, 'jeb_id'), $query);
            $this->assertSame([], array_values(array_diff(array_column($rows, 'sector'), $selected)), $query);
        }
        $this->getJson(self::URL.'?sector=Unknown')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_database_cache_avoids_rereading_startups_until_the_ten_minute_ttl(): void
    {
        config(['cache.default' => 'database']);
        $startup = JebStartup::create(['jeb_id' => 1, 'name' => 'Before']);
        $this->freezeTime();
        $this->getJson(self::URL)->assertOk()->assertJsonPath('data.0.name', 'Before');
        $startup->update(['name' => 'After']);

        $this->travel(599)->seconds();
        DB::enableQueryLog();
        $this->getJson(self::URL)->assertOk()->assertJsonPath('data.0.name', 'Before');
        $this->assertStringNotContainsString('jeb_startups', implode(' ', array_column(DB::getQueryLog(), 'query')));
        $this->travel(2)->seconds();
        $this->getJson(self::URL)->assertOk()->assertJsonPath('data.0.name', 'After');
    }

    public function test_a_new_profile_is_visible_immediately_even_when_the_catalog_was_already_opened(): void
    {
        $this->getJson(self::URL)->assertOk()->assertJsonCount(0, 'data');
        $id = $this->publish();
        $this->getJson(self::URL)->assertOk()->assertJsonPath('data.0.jeb_id', $id);
    }

    public function test_the_founder_can_retrieve_the_published_profile_from_their_own_list(): void
    {
        $id = $this->publish();
        $this->getJson('/api/jeb/founders/'.auth()->id().'/startups')
            ->assertOk()->assertJsonPath('0.jeb_id', $id);
    }

    public function test_edits_and_deletion_refresh_all_catalog_pages_without_flushing_other_data(): void
    {
        config(['cache.default' => 'database']);
        Cache::put('other-resource', 'untouched', 3600);
        $id = $this->publish();
        $this->getJson(self::URL.'?sector=Energy')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson(self::URL.'?sector=EdTech')->assertOk()->assertJsonCount(0, 'data');

        $this->putJson(self::URL."/$id", ['sector' => 'EdTech'])->assertOk();
        $this->getJson(self::URL.'?sector=Energy')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson(self::URL.'?sector=EdTech')->assertOk()->assertJsonCount(1, 'data');
        Sanctum::actingAs($this->user('admin'));
        $this->deleteJson(self::URL."/$id")->assertOk();
        $this->getJson(self::URL.'?sector=EdTech')->assertOk()->assertJsonCount(0, 'data');
        $this->assertSame('untouched', Cache::get('other-resource'));
    }

    private function publish(): int
    {
        $owner = $this->user();
        Sanctum::actingAs($owner);

        return $this->postJson(self::URL, [
            'name' => 'Loop', 'email' => 'loop@example.test',
            'sector' => 'Energy', 'maturity' => 'Seed', 'user_id' => $owner->id,
        ])->assertCreated()->json('data.jeb_id');
    }
}
