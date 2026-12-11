/**
 * Cache Warm-up Utility
 * Pre-loads common data into cache for better initial performance
 */

import { getNews } from './services/newsService';
import { getStartups } from './services/startupService';
import { getUsers } from './services/userService';
import cacheService from './services/cacheService';

/**
 * Warm up cache with common data patterns
 */
export const warmUpCache = async () => {
  console.log('Starting cache warm-up...');

  const warmUpTasks = [
    // Common news queries
    { name: 'Recent News', fn: () => getNews({ limit: 10 }) },
    { name: 'All Categories News', fn: () => getNews({ limit: 50 }) },

    // Common startup queries
    { name: 'Featured Startups', fn: () => getStartups({ limit: 20 }) },
    { name: 'Tech Startups', fn: () => getStartups({ sector: ['Technology', 'Tech'] }) },
    { name: 'Early Stage Startups', fn: () => getStartups({ maturity: ['Seed', 'Early'] }) },

    // User data
    { name: 'Recent Users', fn: () => getUsers({ limit: 20 }) },
  ];

  const results = {};
  const errors = [];

  for (const task of warmUpTasks) {
    try {
      console.log(`  • Loading ${task.name}...`);
      const data = await task.fn();
      results[task.name] = {
        success: true,
        count: Array.isArray(data) ? data.length : 1,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.warn(`  ✗ Failed to load ${task.name}:`, error.message);
      errors.push({ task: task.name, error: error.message });
      results[task.name] = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  const stats = cacheService.getStats();

  console.log('Cache warm-up completed!');
  console.log(`  • Cache entries: ${stats.cacheSize}`);
  console.log(`  • Memory usage: ${stats.memoryUsage}`);
  console.log(`  • Successful tasks: ${Object.values(results).filter(r => r.success).length}`);
  console.log(`  • Failed tasks: ${errors.length}`);

  if (errors.length > 0) {
    console.warn('Warm-up errors:', errors);
  }

  return {
    results,
    errors,
    stats,
    timestamp: new Date().toISOString()
  };
};

/**
 * Preload specific data into cache
 */
export const preloadData = async (configs) => {
  const results = [];

  for (const config of configs) {
    try {
      const data = await config.apiFunction(...(config.args || []));
      results.push({
        key: config.key || config.apiFunction.name,
        success: true,
        dataSize: JSON.stringify(data).length
      });
    } catch (error) {
      results.push({
        key: config.key || config.apiFunction.name,
        success: false,
        error: error.message
      });
    }
  }

  return results;
};

/**
 * Schedule periodic cache warm-up
 */
export const scheduleWarmUp = (intervalMinutes = 30) => {
  const interval = intervalMinutes * 60 * 1000;

  console.log(`Scheduling cache warm-up every ${intervalMinutes} minutes`);

  // Initial warm-up
  warmUpCache();

  // Periodic warm-up
  return setInterval(() => {
    console.log('Scheduled cache warm-up starting...');
    warmUpCache();
  }, interval);
};

/**
 * Smart cache warm-up based on user behavior
 */
export const smartWarmUp = async (userPreferences = {}) => {
  const tasks = [];

  // Base data everyone needs
  tasks.push(
    { name: 'Essential News', fn: () => getNews({ limit: 5 }) },
    { name: 'Featured Startups', fn: () => getStartups({ limit: 10 }) }
  );

  // User-specific data
  if (userPreferences.favoriteSectors) {
    for (const sector of userPreferences.favoriteSectors) {
      tasks.push({
        name: `${sector} Startups`,
        fn: () => getStartups({ sector: [sector] })
      });
    }
  }

  if (userPreferences.location) {
    tasks.push({
      name: 'Local Startups',
      fn: () => getStartups({ location: [userPreferences.location] })
    });
  }

  // Execute tasks
  for (const task of tasks) {
    try {
      await task.fn();
      console.log(`✓ Preloaded ${task.name}`);
    } catch (error) {
      console.warn(`✗ Failed to preload ${task.name}:`, error.message);
    }
  }
};

/**
 * Cache health check
 */
export const cacheHealthCheck = () => {
  const stats = cacheService.getStats();
  const entries = cacheService.getEntries();

  const health = {
    status: 'healthy',
    issues: [],
    recommendations: [],
    stats
  };

  // Check hit rate
  const hitRate = parseFloat(stats.hitRate);
  if (hitRate < 50) {
    health.status = 'warning';
    health.issues.push('Low cache hit rate');
    health.recommendations.push('Consider adjusting TTL values or improving cache usage');
  }

  // Check memory usage
  const memoryMB = parseFloat(stats.memoryUsage);
  if (memoryMB > 100) {
    health.status = 'warning';
    health.issues.push('High memory usage');
    health.recommendations.push('Consider reducing cache TTL or implementing more aggressive cleanup');
  }

  // Check entry count
  if (stats.cacheSize > 1000) {
    health.issues.push('Large number of cache entries');
    health.recommendations.push('Review cache key generation to avoid cache fragmentation');
  }

  // Check for stale entries
  const now = Date.now();
  const staleEntries = entries.filter(entry => {
    const entryTime = new Date(entry.timestamp).getTime();
    return now - entryTime > 60 * 60 * 1000; // 1 hour
  });

  if (staleEntries.length > 0) {
    health.issues.push(`${staleEntries.length} potentially stale entries`);
    health.recommendations.push('Consider reducing TTL or clearing old cache');
  }

  if (health.issues.length === 0) {
    health.status = 'healthy';
  }

  return health;
};

export default {
  warmUpCache,
  preloadData,
  scheduleWarmUp,
  smartWarmUp,
  cacheHealthCheck
};
