<?php

namespace Tests\Unit;

use App\Services\JebCacheService;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CacheFilterTest extends TestCase
{
    public static function emptyFilters(): iterable
    {
        yield 'missing value' => [null];
        yield 'blank text' => [''];
        yield 'empty selection' => [[]];
    }

    #[DataProvider('emptyFilters')]
    public function test_a_blank_sector_is_equivalent_to_no_sector_filter(mixed $sector): void
    {
        $params = ['maturity' => 'MVP'];
        $this->assertSame(
            JebCacheService::generateKey('startups', $params),
            JebCacheService::generateKey('startups', $params + ['sector' => $sector])
        );
    }

    public function test_the_same_filter_on_different_resources_uses_separate_keys(): void
    {
        $params = ['limit' => 10];
        $this->assertNotSame(
            JebCacheService::generateKey('startups', $params),
            JebCacheService::generateKey('news', $params)
        );
    }
}
