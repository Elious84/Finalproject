<?php

namespace Tests\Unit;

use App\Services\JebCacheService;
use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\TestCase;
use Random\Engine\Mt19937;
use Random\Randomizer;

#[Group('pbt')]
class CacheKeyPropertyTest extends TestCase
{
    public function test_reordering_parameters_preserves_the_key_but_changing_a_positive_limit_does_not(): void
    {
        $random = new Randomizer(new Mt19937(1701));
        for ($i = 0; $i < 200; $i++) {
            $type = $random->shuffleArray(['startups', 'news', 'events'])[0];
            $params = [
                'limit' => $random->getInt(1, 100),
                'skip' => $random->getInt(0, 80),
                'search' => bin2hex($random->getBytes(5)),
                'sector' => $random->shuffleArray(['Health', 'Énergie', null, '', '0'])[0],
            ];
            $shuffled = [];
            foreach ($random->shuffleArray(array_keys($params)) as $name) {
                $shuffled[$name] = $params[$name];
            }

            $key = JebCacheService::generateKey($type, $params);
            $case = "$type ".json_encode($params);
            $this->assertSame($key, JebCacheService::generateKey($type, $shuffled), $case);
            $shuffled['limit']++;
            $this->assertNotSame($key, JebCacheService::generateKey($type, $shuffled), $case);
        }
    }

    public function test_explicit_zero_is_distinct_from_an_omitted_limit(): void
    {
        // Minimal counterexample for the key generator, independent of controller defaults.
        $this->assertNotSame(
            JebCacheService::generateKey('startups', []),
            JebCacheService::generateKey('startups', ['limit' => 0])
        );
    }
}
