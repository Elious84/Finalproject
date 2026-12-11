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

  /**
   * Make a POST request and invalidate related cache
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Request options
   * @param {Object} options.headers - Additional headers
   * @param {Array} options.invalidatePatterns - Cache patterns to invalidate
   * @param {boolean} options.isFormData - Whether data is FormData
   * @returns {Promise} Response data
   */
  async post(endpoint, data = {}, options = {}) {
    const {
      headers = {},
      invalidatePatterns = [],
      isFormData = false
    } = options;

    const url = this.buildURL(endpoint);

    try {
      const requestHeaders = isFormData
        ? { ...headers } // Don't set Content-Type for FormData
        : { ...this.defaultHeaders, ...headers };

      const response = await fetch(url, {
        method: 'POST',
        headers: requestHeaders,
        body: isFormData ? data : JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
      }

      const responseData = await response.json();

      // Invalidate cache patterns
      this.invalidateRelatedCache(endpoint, invalidatePatterns);

      return responseData;
    } catch (error) {
      console.error(`POST request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Make a PUT request and invalidate related cache
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body data
   * @param {Object} options - Request options
   * @returns {Promise} Response data
   */
  async put(endpoint, data = {}, options = {}) {
    const {
      headers = {},
      invalidatePatterns = [],
      isFormData = false
    } = options;

    const url = this.buildURL(endpoint);

    try {
      const requestHeaders = isFormData
        ? { ...headers }
        : { ...this.defaultHeaders, ...headers };

      const response = await fetch(url, {
        method: 'PUT',
        headers: requestHeaders,
        body: isFormData ? data : JSON.stringify(data)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const error = new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
        error.status = response.status;
        error.response = errorData;
        
        // Log detailed error for debugging
        console.error('PUT Error Details:', {
          status: response.status,
          statusText: response.statusText,
          url: endpoint,
          data: data,
          errorResponse: errorData
        });
        
        throw error;
      }

      const responseData = await response.json();

      // Invalidate cache patterns
      this.invalidateRelatedCache(endpoint, invalidatePatterns);

      return responseData;
    } catch (error) {
      console.error(`PUT request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  /**
   * Make a DELETE request and invalidate related cache
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise} Response data
   */
  async delete(endpoint, options = {}) {
    const {
      headers = {},
      invalidatePatterns = []
    } = options;

    const url = this.buildURL(endpoint);

    try {
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          ...this.defaultHeaders,
          ...headers
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
      }

      const responseData = await response.json();

      // Invalidate cache patterns
      this.invalidateRelatedCache(endpoint, invalidatePatterns);

      return responseData;
    } catch (error) {
      console.error(`DELETE request failed for ${endpoint}:`, error);
      throw error;
    }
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
