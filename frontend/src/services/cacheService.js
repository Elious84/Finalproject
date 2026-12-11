/**
 * Advanced Cache Service for JEB Survivor Application
 * Provides intelligent caching with TTL, invalidation, and storage management
 */

class CacheService {
  constructor() {
    this.cache = new Map();
    this.timeouts = new Map();
    this.dependencies = new Map(); // Track cache dependencies for smart invalidation
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      sets: 0
    };

    // Default TTL values (in milliseconds)
    this.defaultTTL = {
      news: 5 * 60 * 1000,        // 5 minutes for news
      startups: 10 * 60 * 1000,   // 10 minutes for startups
      users: 15 * 60 * 1000,      // 15 minutes for users
      events: 5 * 60 * 1000,      // 5 minutes for events
      messages: 1 * 60 * 1000,    // 1 minute for messages
      investors: 30 * 60 * 1000,  // 30 minutes for investors
      default: 10 * 60 * 1000     // 10 minutes default
    };

    // Initialize from localStorage if available
    this.loadFromStorage();

    // Set up periodic cleanup
    this.setupCleanup();
  }

  /**
   * Generate a cache key from URL and parameters
   * @param {string} endpoint - API endpoint
   * @param {Object} params - Query parameters
   * @param {string} method - HTTP method
   * @returns {string} cache key
   */
  generateKey(endpoint, params = {}, method = 'GET') {
    const cleanEndpoint = endpoint.replace(/^\/+|\/+$/g, '');
    const sortedParams = Object.keys(params)
      .sort()
      .reduce((result, key) => {
        result[key] = params[key];
        return result;
      }, {});

    const paramString = Object.keys(sortedParams).length > 0
      ? JSON.stringify(sortedParams)
      : '';

    return `${method}:${cleanEndpoint}:${paramString}`;
  }

  /**
   * Determine cache type from endpoint
   * @param {string} endpoint
   * @returns {string} cache type
   */
  getCacheType(endpoint) {
    if (endpoint.includes('/news')) return 'news';
    if (endpoint.includes('/startups')) return 'startups';
    if (endpoint.includes('/users')) return 'users';
    if (endpoint.includes('/events')) return 'events';
    if (endpoint.includes('/messages')) return 'messages';
    if (endpoint.includes('/investors')) return 'investors';
    return 'default';
  }

  /**
   * Get TTL for a specific cache type
   * @param {string} cacheType
   * @returns {number} TTL in milliseconds
   */
  getTTL(cacheType) {
    return this.defaultTTL[cacheType] || this.defaultTTL.default;
  }

  /**
   * Set cache entry with TTL
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   * @param {number} ttl - Time to live in milliseconds
   * @param {Array} dependencies - Cache keys this entry depends on
   */
  set(key, data, ttl = null, dependencies = []) {
    // Clear existing timeout if any
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
    }

    // Store data with metadata
    const entry = {
      data,
      timestamp: Date.now(),
      ttl: ttl || this.getTTL(this.getCacheType(key)),
      dependencies,
      accessed: Date.now(),
      accessCount: 0
    };

    this.cache.set(key, entry);
    this.stats.sets++;

    // Set up automatic expiration
    const timeout = setTimeout(() => {
      this.delete(key);
      this.stats.evictions++;
    }, entry.ttl);

    this.timeouts.set(key, timeout);

    // Track dependencies
    dependencies.forEach(dep => {
      if (!this.dependencies.has(dep)) {
        this.dependencies.set(dep, new Set());
      }
      this.dependencies.get(dep).add(key);
    });

    // Persist to storage
    this.saveToStorage();
  }

  /**
   * Get cache entry
   * @param {string} key - Cache key
   * @returns {any|null} Cached data or null if not found/expired
   */
  get(key) {
    if (!this.cache.has(key)) {
      this.stats.misses++;
      return null;
    }

    const entry = this.cache.get(key);
    const now = Date.now();

    // Check if expired
    if (now - entry.timestamp > entry.ttl) {
      this.delete(key);
      this.stats.misses++;
      this.stats.evictions++;
      return null;
    }

    // Update access information
    entry.accessed = now;
    entry.accessCount++;
    this.stats.hits++;

    return entry.data;
  }

  /**
   * Check if key exists and is valid
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    return this.get(key) !== null;
  }

  /**
   * Delete cache entry
   * @param {string} key
   */
  delete(key) {
    if (this.cache.has(key)) {
      // Clear timeout
      if (this.timeouts.has(key)) {
        clearTimeout(this.timeouts.get(key));
        this.timeouts.delete(key);
      }

      // Remove from cache
      this.cache.delete(key);

      // Clean up dependencies
      this.dependencies.forEach((dependents, depKey) => {
        dependents.delete(key);
        if (dependents.size === 0) {
          this.dependencies.delete(depKey);
        }
      });

      this.saveToStorage();
    }
  }

  /**
   * Invalidate cache entries by pattern or dependencies
   * @param {string|RegExp} pattern - Pattern to match cache keys
   * @param {boolean} useDependencies - Whether to use dependency tracking
   */
  invalidate(pattern, useDependencies = true) {
    const keysToDelete = [];

    if (typeof pattern === 'string') {
      // Exact match or prefix match
      if (pattern.endsWith('*')) {
        const prefix = pattern.slice(0, -1);
        for (const key of this.cache.keys()) {
          if (key.startsWith(prefix)) {
            keysToDelete.push(key);
          }
        }
      } else {
        // Check dependencies
        if (useDependencies && this.dependencies.has(pattern)) {
          this.dependencies.get(pattern).forEach(key => {
            keysToDelete.push(key);
          });
        }
        // Also delete the key itself
        if (this.cache.has(pattern)) {
          keysToDelete.push(pattern);
        }
      }
    } else if (pattern instanceof RegExp) {
      // Regex pattern
      for (const key of this.cache.keys()) {
        if (pattern.test(key)) {
          keysToDelete.push(key);
        }
      }
    }

    // Delete all matched keys
    keysToDelete.forEach(key => this.delete(key));

    console.log(`Cache invalidated: ${keysToDelete.length} entries removed for pattern: ${pattern}`);
  }

  /**
   * Invalidate by cache type
   * @param {string} cacheType
   */
  invalidateByType(cacheType) {
    this.invalidate(new RegExp(`^[^:]*:.*${cacheType}.*:`));
  }

  /**
   * Clear all cache
   */
  clear() {
    // Clear all timeouts
    this.timeouts.forEach(timeout => clearTimeout(timeout));

    // Clear all maps
    this.cache.clear();
    this.timeouts.clear();
    this.dependencies.clear();

    // Reset stats
    this.stats = {
      hits: 0,
      misses: 0,
      evictions: 0,
      sets: 0
    };

    // Clear storage
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('jeb_cache_data');
      localStorage.removeItem('jeb_cache_stats');
    }
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    const total = this.stats.hits + this.stats.misses;
    return {
      ...this.stats,
      hitRate: total > 0 ? (this.stats.hits / total * 100).toFixed(2) + '%' : '0%',
      totalRequests: total,
      cacheSize: this.cache.size,
      memoryUsage: this.getMemoryUsage()
    };
  }

  /**
   * Estimate memory usage
   * @returns {string} Memory usage estimate
   */
  getMemoryUsage() {
    let size = 0;
    for (const [key, entry] of this.cache) {
      size += JSON.stringify(key).length;
      size += JSON.stringify(entry.data).length;
    }

    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  /**
   * Load cache from localStorage
   */
  loadFromStorage() {
    if (typeof localStorage === 'undefined') return;

    try {
      const cacheData = localStorage.getItem('jeb_cache_data');
      const cacheStats = localStorage.getItem('jeb_cache_stats');

      if (cacheData) {
        const parsed = JSON.parse(cacheData);
        const now = Date.now();

        // Only load non-expired entries
        for (const [key, entry] of Object.entries(parsed)) {
          if (entry.timestamp && entry.ttl &&
              (now - entry.timestamp) < entry.ttl) {
            this.cache.set(key, entry);

            // Set up timeout for remaining TTL
            const remainingTTL = entry.ttl - (now - entry.timestamp);
            if (remainingTTL > 0) {
              const timeout = setTimeout(() => {
                this.delete(key);
                this.stats.evictions++;
              }, remainingTTL);
              this.timeouts.set(key, timeout);
            }
          }
        }
      }

      if (cacheStats) {
        this.stats = { ...this.stats, ...JSON.parse(cacheStats) };
      }
    } catch (error) {
      console.warn('Failed to load cache from storage:', error);
    }
  }

  /**
   * Save cache to localStorage with size management
   */
  saveToStorage() {
    if (typeof localStorage === 'undefined') return;

    try {
      const cacheData = Object.fromEntries(this.cache);
      const dataString = JSON.stringify(cacheData);
      
      // Check if data size is too large (localStorage has ~5-10MB limit)
      const estimatedSize = new Blob([dataString]).size;
      const maxSize = 4 * 1024 * 1024; // 4MB limit for safety
      
      if (estimatedSize > maxSize) {
        console.warn('Cache size too large, performing cleanup before saving');
        this.performStorageCleanup();
        // Try again with cleaned cache
        const cleanedData = Object.fromEntries(this.cache);
        localStorage.setItem('jeb_cache_data', JSON.stringify(cleanedData));
      } else {
        localStorage.setItem('jeb_cache_data', dataString);
      }
      
      localStorage.setItem('jeb_cache_stats', JSON.stringify(this.stats));
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('Storage quota exceeded, clearing old cache entries');
        this.performStorageCleanup();
        try {
          const cacheData = Object.fromEntries(this.cache);
          localStorage.setItem('jeb_cache_data', JSON.stringify(cacheData));
          localStorage.setItem('jeb_cache_stats', JSON.stringify(this.stats));
        } catch (retryError) {
          console.error('Failed to save cache even after cleanup:', retryError);
          // Clear cache completely if still failing
          this.clear();
        }
      } else {
        console.warn('Failed to save cache to storage:', error);
      }
    }
  }

  /**
   * Perform aggressive cleanup when storage is full
   */
  performStorageCleanup() {
    const now = Date.now();
    const entries = Array.from(this.cache.entries());
    
    // Sort by age (oldest first) and remove half of the entries
    entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
    
    const toRemove = Math.ceil(entries.length / 2);
    for (let i = 0; i < toRemove; i++) {
      this.delete(entries[i][0]);
      this.stats.evictions++;
    }
    
    console.log(`Cleaned up ${toRemove} cache entries to free storage space`);
  }

  /**
   * Set up periodic cleanup of expired entries
   */
  setupCleanup() {
    setInterval(() => {
      const now = Date.now();
      const keysToDelete = [];

      for (const [key, entry] of this.cache) {
        if (now - entry.timestamp > entry.ttl) {
          keysToDelete.push(key);
        }
      }

      keysToDelete.forEach(key => {
        this.delete(key);
        this.stats.evictions++;
      });

      if (keysToDelete.length > 0) {
        console.log(`Cache cleanup: removed ${keysToDelete.length} expired entries`);
      }
    }, 60000); // Run every minute
  }

  /**
   * Get cache entries for debugging
   * @returns {Array} Array of cache entries with metadata
   */
  getEntries() {
    const entries = [];
    for (const [key, entry] of this.cache) {
      entries.push({
        key,
        timestamp: new Date(entry.timestamp).toISOString(),
        ttl: entry.ttl,
        accessCount: entry.accessCount,
        lastAccessed: new Date(entry.accessed).toISOString(),
        dataSize: JSON.stringify(entry.data).length
      });
    }
    return entries.sort((a, b) => b.accessCount - a.accessCount);
  }
}

// Create singleton instance
const cacheService = new CacheService();

export default cacheService;

// Export utility functions
export const {
  get: getCache,
  set: setCache,
  has: hasCache,
  delete: deleteCache,
  clear: clearCache,
  invalidate: invalidateCache,
  invalidateByType: invalidateByType,
  getStats: getCacheStats,
  generateKey: generateCacheKey
} = cacheService;
