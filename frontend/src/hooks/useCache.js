import { useState, useEffect, useCallback } from 'react';
import cacheService from '../services/cacheService';
import { CACHE_CONFIG } from '../config/cache';

/**
 * React hook for cache management and statistics
 * @returns {Object} Cache management utilities
 */
export const useCache = () => {
  const [stats, setStats] = useState(cacheService.getStats());
  const [isEnabled, setIsEnabled] = useState(true);

  // Update stats periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(cacheService.getStats());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  const clearCache = useCallback(() => {
    cacheService.clear();
    setStats(cacheService.getStats());
  }, []);

  const invalidateByType = useCallback((type) => {
    cacheService.invalidateByType(type);
    setStats(cacheService.getStats());
  }, []);

  const invalidatePattern = useCallback((pattern) => {
    cacheService.invalidate(pattern);
    setStats(cacheService.getStats());
  }, []);

  const getEntries = useCallback(() => {
    return cacheService.getEntries();
  }, []);

  const toggleCache = useCallback(() => {
    setIsEnabled(!isEnabled);
  }, [isEnabled]);

  return {
    stats,
    isEnabled,
    clearCache,
    invalidateByType,
    invalidatePattern,
    getEntries,
    toggleCache
  };
};

/**
 * React hook for cached API calls with loading states
 * @param {Function} apiFunction - The API function to call
 * @param {Array} dependencies - Dependencies that trigger refetch
 * @param {Object} options - Configuration options
 * @returns {Object} { data, loading, error, refetch }
 */
export const useCachedApi = (apiFunction, dependencies = [], options = {}) => {
  const {
    skipCache = false,
    autoRefresh = false,
    refreshInterval = 30000, // 30 seconds
    onSuccess,
    onError
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (...args) => {
    setLoading(true);
    setError(null);

    try {
      let result;

      if (typeof apiFunction === 'function') {
        // If it's a function that takes skipCache parameter
        if (apiFunction.length > args.length) {
          result = await apiFunction(...args, skipCache);
        } else {
          result = await apiFunction(...args);
        }
      } else {
        throw new Error('apiFunction must be a function');
      }

      setData(result);

      if (onSuccess) {
        onSuccess(result);
      }

      return result;
    } catch (err) {
      setError(err);

      if (onError) {
        onError(err);
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction, skipCache, onSuccess, onError]);

  const refetch = useCallback((...args) => {
    return fetchData(...args);
  }, [fetchData]);

  // Initial fetch and dependency-based refetch
  useEffect(() => {
    fetchData();
  }, dependencies);

  // Auto-refresh functionality
  useEffect(() => {
    if (autoRefresh && refreshInterval > 0) {
      const interval = setInterval(() => {
        fetchData();
      }, refreshInterval);

      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval, fetchData]);

  return {
    data,
    loading,
    error,
    refetch
  };
};

/**
 * Hook for preloading data into cache
 * @param {Array} preloadConfigs - Array of { apiFunction, args, ttl }
 */
export const usePreloadCache = (preloadConfigs = []) => {
  const [preloadStatus, setPreloadStatus] = useState({});

  useEffect(() => {
    const preloadData = async () => {
      const status = {};

      for (const config of preloadConfigs) {
        const { apiFunction, args = [], ttl } = config;
        const key = `${apiFunction.name}_${JSON.stringify(args)}`;

        try {
          status[key] = 'loading';
          setPreloadStatus({ ...status });

          await apiFunction(...args);
          status[key] = 'success';
        } catch (error) {
          status[key] = 'error';
          console.warn(`Failed to preload ${key}:`, error);
        }
      }

      setPreloadStatus(status);
    };

    if (preloadConfigs.length > 0) {
      preloadData();
    }
  }, [preloadConfigs]);

  return preloadStatus;
};

/**
 * Hook for cache debugging and monitoring
 */
export const useCacheDebug = () => {
  const [entries, setEntries] = useState([]);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        setEntries(cacheService.getEntries());
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isVisible]);

  const toggleDebug = useCallback(() => {
    setIsVisible(!isVisible);
    if (!isVisible) {
      setEntries(cacheService.getEntries());
    }
  }, [isVisible]);

  return {
    entries,
    isVisible,
    toggleDebug,
    stats: cacheService.getStats()
  };
};
