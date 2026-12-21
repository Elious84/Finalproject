/**
 * HTTP Service with integrated caching
 * Provides a centralized way to make API calls with automatic caching
 */

import cacheService from './cacheService.js';
import { API_BASE_URL } from '../config/api.js';

class HttpService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.defaultHeaders = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };
  }

  /**
   * Make a cached GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @param {Object} options.params - Query parameters
   * @param {Object} options.headers - Additional headers
   * @param {number} options.ttl - Cache TTL override
   * @param {boolean} options.skipCache - Skip cache for this request
   * @param {Array} options.dependencies - Cache dependencies
   * @returns {Promise} Response data
   */
  async get(endpoint, options = {}) {
    const {
      params = {},
      headers = {},
      ttl = null,
      skipCache = false,
      dependencies = []
    } = options;

    // Build URL with parameters
    const url = this.buildURL(endpoint, params);
    const cacheKey = cacheService.generateKey(endpoint, params, 'GET');

    // Try cache first (unless skipped)
    if (!skipCache) {
      const cachedData = cacheService.get(cacheKey);
      if (cachedData !== null) {
        console.log(`Cache HIT for ${endpoint}`, cacheService.getStats());
        return cachedData;
      }
    }

    console.log(`Cache MISS for ${endpoint} - Making API call`);

    try {
      // Make API request
      const response = await fetch(url, {
        method: 'GET',
        cache: skipCache ? 'no-cache' : 'default',
        headers: {
          ...this.defaultHeaders,
          ...headers
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();

      // Cache successful response
      if (!skipCache) {
        const cacheType = cacheService.getCacheType(endpoint);
        const cacheTTL = ttl || cacheService.getTTL(cacheType);
        cacheService.set(cacheKey, data, cacheTTL, dependencies);
        console.log(`Cached ${endpoint} for ${cacheTTL}ms`);
      }

      return data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  post(endpoint, data = {}, options = {}) {
    return this.mutate('POST', endpoint, data, options);
  }

  put(endpoint, data = {}, options = {}) {
    return this.mutate('PUT', endpoint, data, options);
  }

  delete(endpoint, options = {}) {
    return this.mutate('DELETE', endpoint, undefined, options);
  }

  async mutate(method, endpoint, data, options) {
    const url = new URL(endpoint, this.baseURL);
    if (url.origin !== new URL(this.baseURL).origin || !url.pathname.startsWith('/api/')) {
      throw new Error('Expected a local API endpoint');
    }

    const headers = new Headers({ Accept: 'application/json', ...options.headers });
    const token = localStorage.getItem('token');
    if (token) headers.set('Authorization', `Bearer ${token}`);

    // The browser supplies the boundary when sending FormData.
    const multipart = data instanceof FormData || options.isFormData;
    if (multipart) headers.delete('Content-Type');
    else if (data !== undefined) headers.set('Content-Type', 'application/json');

    const response = await fetch(url, {
      method,
      headers,
      redirect: 'error',
      body: multipart ? data : JSON.stringify(data),
    });

    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      const error = new Error(details.message || details.error || `HTTP Error: ${response.status}`);
      error.status = response.status;
      error.response = details;
      throw error;
    }

    this.invalidateRelatedCache(endpoint, options.invalidatePatterns);
    return response.status === 204 ? null : response.json();
  }

  /**
   * Build full URL with parameters
   * @param {string} endpoint
   * @param {Object} params
   * @returns {string} Full URL
   */
  buildURL(endpoint, params = {}) {
    const url = new URL(endpoint, this.baseURL);

    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null) {
        if (Array.isArray(params[key])) {
          url.searchParams.append(key, params[key].join(','));
        } else {
          url.searchParams.append(key, params[key].toString());
        }
      }
    });

    return url.toString();
  }

  /**
   * Invalidate related cache entries after mutations
   * @param {string} endpoint
   * @param {Array} additionalPatterns
   */
  invalidateRelatedCache(endpoint, additionalPatterns = []) {
    // Determine cache type from endpoint
    const cacheType = cacheService.getCacheType(endpoint);

    // Default invalidation patterns based on endpoint
    const defaultPatterns = this.getDefaultInvalidationPatterns(endpoint, cacheType);

    // Combine with additional patterns
    const allPatterns = [...defaultPatterns, ...additionalPatterns];

    // Invalidate each pattern
    allPatterns.forEach(pattern => {
      cacheService.invalidate(pattern);
    });

    console.log(`Invalidated cache for ${endpoint}:`, allPatterns);
  }

  /**
   * Get default cache invalidation patterns for an endpoint
   * @param {string} endpoint
   * @param {string} cacheType
   * @returns {Array} Invalidation patterns
   */
  getDefaultInvalidationPatterns(endpoint, cacheType) {
    const patterns = [];

    // Invalidate all entries of the same type
    patterns.push(new RegExp(`^GET:.*${cacheType}.*:`));

    // Specific patterns based on endpoint
    if (endpoint.includes('/news')) {
      patterns.push(/^GET:.*\/api\/jeb\/news.*/);
      // If it's a specific news item, also invalidate news lists
      if (/\/news\/\d+/.test(endpoint)) {
        patterns.push(/^GET:.*\/api\/jeb\/news[^\/]*$/);
      }
    }

    if (endpoint.includes('/startups')) {
      patterns.push(/^GET:.*\/api\/jeb\/startups.*/);
      // Invalidate user-startup relations
      patterns.push(/^GET:.*\/api\/jeb\/user-startups.*/);
    }

    if (endpoint.includes('/users')) {
      patterns.push(/^GET:.*\/api\/jeb\/users.*/);
      // Also invalidate user-startup relations if user is modified
      patterns.push(/^GET:.*\/api\/jeb\/user-startups.*/);
    }

    if (endpoint.includes('/events')) {
      patterns.push(/^GET:.*\/api\/jeb\/events.*/);
    }

    if (endpoint.includes('/messages')) {
      patterns.push(/^GET:.*\/api\/jeb\/messages.*/);
    }

    if (endpoint.includes('/investors')) {
      patterns.push(/^GET:.*\/api\/jeb\/investors.*/);
    }

    return patterns;
  }

  /**
   * Preload data into cache
   * @param {string} endpoint
   * @param {Object} params
   * @param {number} ttl
   */
  async preload(endpoint, params = {}, ttl = null) {
    try {
      await this.get(endpoint, { params, ttl });
      console.log(`Preloaded cache for ${endpoint}`);
    } catch (error) {
      console.warn(`Failed to preload cache for ${endpoint}:`, error);
    }
  }

  /**
   * Refresh specific cache entry
   * @param {string} endpoint
   * @param {Object} params
   */
  async refreshCache(endpoint, params = {}) {
    const cacheKey = cacheService.generateKey(endpoint, params, 'GET');
    cacheService.delete(cacheKey);
    return this.get(endpoint, { params });
  }
}

// Create singleton instance
const httpService = new HttpService();

export default httpService;

// Export convenience methods
export const {
  get: httpGet,
  post: httpPost,
  put: httpPut,
  delete: httpDelete,
  preload: preloadCache,
  refreshCache
} = httpService;
