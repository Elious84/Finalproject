<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * Enhanced Cache Service for JEB API
 * Provides intelligent caching with TTL and tag-based invalidation
 */
class JebCacheService
{
    /**
     * Cache TTL values in seconds
     */
    const TTL = [
        'news' => 300,        // 5 minutes
        'startups' => 600,    // 10 minutes
        'users' => 900,       // 15 minutes
        'events' => 300,      // 5 minutes
        'messages' => 60,     // 1 minute
        'investors' => 1800,  // 30 minutes
        'default' => 600      // 10 minutes
    ];

    /**
     * Cache tags for organized invalidation
     */
    const TAGS = [
        'news' => 'jeb_news',
        'startups' => 'jeb_startups',
        'users' => 'jeb_users',
        'events' => 'jeb_events',
        'messages' => 'jeb_messages',
        'investors' => 'jeb_investors'
    ];

    /**
     * Generate cache key
     *
     * @param string $type
     * @param array $params
     * @return string
     */
    public static function generateKey(string $type, array $params = []): string
    {
        $baseKey = "jeb_{$type}";

        if (empty($params)) {
            return $baseKey;
        }

        // Sort parameters for consistent keys
        ksort($params);

        // Remove null values and empty arrays
        $filteredParams = array_filter($params, function ($value) {
            return $value !== null && $value !== '' && $value !== [];
        });

        if (empty($filteredParams)) {
            return $baseKey;
        }

        $paramString = http_build_query($filteredParams);
        return $baseKey . '_' . md5($paramString);
    }

    // Database caches have no tags. Rotating a per-type prefix invalidates
    // every filtered page, while the previous entries expire on their own.
    private static function storageKey(string $type, array $params): string
    {
        $version = Cache::get("jeb:version:{$type}", '0');

        return $version.':'.self::generateKey($type, $params);
    }

    /**
     * Get data from cache or execute callback
     *
     * @param string $type
     * @param array $params
     * @param callable $callback
     * @param int|null $ttl
     * @return mixed
     */
    public static function remember(string $type, array $params, callable $callback, ?int $ttl = null)
    {
        $ttl = $ttl ?? self::TTL[$type] ?? self::TTL['default'];
        $tags = self::getTagsForType($type);

        try {
            $key = self::storageKey($type, $params);
            if (config('cache.enable_tagging', false) && !empty($tags)) {
                return Cache::tags($tags)->remember($key, $ttl, $callback);
            } else {
                return Cache::remember($key, $ttl, $callback);
            }
        } catch (\Exception $e) {
            Log::warning("Cache operation failed for type {$type}: " . $e->getMessage());
            return $callback();
        }
    }

    /**
     * Store data in cache
     *
     * @param string $type
     * @param array $params
     * @param mixed $data
     * @param int|null $ttl
     * @return bool
     */
    public static function put(string $type, array $params, $data, ?int $ttl = null): bool
    {
        $ttl = $ttl ?? self::TTL[$type] ?? self::TTL['default'];
        $tags = self::getTagsForType($type);

        try {
            $key = self::storageKey($type, $params);
            if (config('cache.enable_tagging', false) && !empty($tags)) {
                return Cache::tags($tags)->put($key, $data, $ttl);
            } else {
                return Cache::put($key, $data, $ttl);
            }
        } catch (\Exception $e) {
            Log::warning("Cache put operation failed for type {$type}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Get data from cache
     *
     * @param string $type
     * @param array $params
     * @return mixed
     */
    public static function get(string $type, array $params = [])
    {
        $tags = self::getTagsForType($type);

        try {
            $key = self::storageKey($type, $params);
            if (config('cache.enable_tagging', false) && !empty($tags)) {
                return Cache::tags($tags)->get($key);
            } else {
                return Cache::get($key);
            }
        } catch (\Exception $e) {
            Log::warning("Cache get operation failed for type {$type}: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Forget specific cache entry
     *
     * @param string $type
     * @param array $params
     * @return bool
     */
    public static function forget(string $type, array $params = []): bool
    {
        $tags = self::getTagsForType($type);

        try {
            $key = self::storageKey($type, $params);
            if (config('cache.enable_tagging', false) && !empty($tags)) {
                return Cache::tags($tags)->forget($key);
            } else {
                return Cache::forget($key);
            }
        } catch (\Exception $e) {
            Log::warning("Cache forget operation failed for type {$type}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Invalidate all cache entries for a specific type
     *
     * @param string $type
     * @return bool
     */
    public static function invalidateType(string $type): bool
    {
        $tags = self::getTagsForType($type);

        try {
            if (config('cache.enable_tagging', false) && !empty($tags)) {
                Cache::tags($tags)->flush();
                return true;
            } else {
                return Cache::forever("jeb:version:{$type}", bin2hex(random_bytes(12)));
            }
        } catch (\Exception $e) {
            Log::warning("Cache invalidation failed for type {$type}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Invalidate related cache entries
     *
     * @param string $primaryType
     * @param array $relatedTypes
     * @return bool
     */
    public static function invalidateRelated(string $primaryType, array $relatedTypes = []): bool
    {
        $success = true;

        // Invalidate primary type
        if (!self::invalidateType($primaryType)) {
            $success = false;
        }

        // Invalidate related types
        foreach ($relatedTypes as $relatedType) {
            if (!self::invalidateType($relatedType)) {
                $success = false;
            }
        }

        Log::info("Cache invalidation completed", [
            'primary_type' => $primaryType,
            'related_types' => $relatedTypes,
            'success' => $success
        ]);

        return $success;
    }

    /**
     * Get cache tags for a specific type
     *
     * @param string $type
     * @return array
     */
    private static function getTagsForType(string $type): array
    {
        $tag = self::TAGS[$type] ?? null;
        return $tag ? [$tag] : [];
    }

    /**
     * Get cache statistics
     *
     * @return array
     */
    public static function getStats(): array
    {
        try {
            $stats = [
                'cache_driver' => config('cache.default'),
                'cache_enabled' => true,
                'timestamp' => now()->toISOString()
            ];

            // Add driver-specific stats if available
            if (config('cache.default') === 'redis') {
                // Redis-specific stats could be added here
                $stats['redis_info'] = 'Available';
            }

            return $stats;
        } catch (\Exception $e) {
            return [
                'cache_driver' => config('cache.default'),
                'cache_enabled' => false,
                'error' => $e->getMessage(),
                'timestamp' => now()->toISOString()
            ];
        }
    }

    /**
     * Clear all cache
     *
     * @return bool
     */
    public static function clearAll(): bool
    {
        try {
            Cache::flush();
            Log::info("All cache cleared");
            return true;
        } catch (\Exception $e) {
            Log::error("Failed to clear cache: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Warm up cache with common data
     *
     * @return array Results of warming operations
     */
    public static function warmUp(): array
    {
        $results = [];

        try {
            // Warm up common news data
            $results['news'] = self::remember('news', ['limit' => 10], function () {
                return \App\Models\JebNews::take(10)->get();
            });

            // Warm up common startup data
            $results['startups'] = self::remember('startups', ['limit' => 10], function () {
                return \App\Models\JebStartup::take(10)->get();
            });

            // Warm up user data (without sensitive info)
            $results['users'] = self::remember('users', ['limit' => 10], function () {
                return \App\Models\JebUser::select(['id', 'name', 'jeb_id'])->take(10)->get();
            });

            Log::info("Cache warm-up completed", ['warmed_types' => array_keys($results)]);
        } catch (\Exception $e) {
            Log::error("Cache warm-up failed: " . $e->getMessage());
            $results['error'] = $e->getMessage();
        }

        return $results;
    }

    /**
     * Get cache key patterns for debugging
     *
     * @return array
     */
    public static function getKeyPatterns(): array
    {
        return [
            'news' => [
                'all' => 'jeb_news',
                'filtered' => 'jeb_news_[hash]',
                'single' => 'jeb_news_id_[id]'
            ],
            'startups' => [
                'all' => 'jeb_startups',
                'filtered' => 'jeb_startups_[hash]',
                'single' => 'jeb_startups_id_[id]'
            ],
            'users' => [
                'all' => 'jeb_users',
                'filtered' => 'jeb_users_[hash]',
                'single' => 'jeb_users_id_[id]'
            ]
        ];
    }
}
