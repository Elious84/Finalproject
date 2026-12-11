import { API_BASE_URL } from '../config/api';
import httpService from './httpService';

/**
 * Service for fetching news from the JEB API with caching
 */

/**
 * Get the full image URL for a news item
 * @param {string} imagePath - The image path from the news data (e.g., "jeb_images/news/1.png")
 * @returns {string|null} - Full URL to the image or null if no image path provided
 */
export const getNewsImageUrl = (imagePath) => {
  if (!imagePath) return null;

  // If the path already includes the full URL, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If path starts with jeb_images, it's the new format from database
  if (imagePath.startsWith('jeb_images/')) {
    return `${API_BASE_URL}/storage/${imagePath}`;
  }

  // Legacy format handling
  if (imagePath.startsWith('/storage/')) {
    return `${API_BASE_URL}${imagePath}`;
  }

  // Default construction
  return `${API_BASE_URL}/storage/${imagePath}`;
};

/**
 * Get all news with optional filtering and pagination
 * @param {Object} params - Query parameters
 * @param {string} params.search - Search query for title, content, category, location
 * @param {Array} params.categories - Array of categories to filter by
 * @param {Array} params.locations - Array of locations to filter by
 * @param {number} params.skip - Number of items to skip (pagination)
 * @param {number} params.limit - Number of items to return
 * @param {boolean} params.skipCache - Skip cache for this request
 * @returns {Promise<Array>} Promise that resolves to an array of news items
 */
export const getNews = async (params = {}) => {
  try {
    const { skipCache = false, ...queryParams } = params;
    
    // Filter out undefined values and build query parameters
    const cleanParams = {};
    if (queryParams.skip) cleanParams.skip = queryParams.skip.toString();
    if (queryParams.limit) cleanParams.limit = queryParams.limit.toString();
    if (queryParams.search) cleanParams.search = queryParams.search;
    if (queryParams.categories && queryParams.categories.length > 0) {
      cleanParams.categories = queryParams.categories.join(',');
    }
    if (queryParams.locations && queryParams.locations.length > 0) {
      cleanParams.locations = queryParams.locations.join(',');
    }

    const data = await httpService.get('/api/jeb/news', {
      params: cleanParams,
      skipCache
    });

    // Format the data for the UI
    const formattedNews = Array.isArray(data) ? data : [];

    return formattedNews.map(newsItem => ({
      id: newsItem.id,
      jebId: newsItem.jeb_id || newsItem.id,
      title: newsItem.title || "Title not available",
      content: newsItem.content || "Content not available",
      summary: newsItem.summary || "",
      newsDate: newsItem.news_date || newsItem.created_at,
      location: newsItem.location || "Location not specified",
      category: newsItem.category || "General",
      author: newsItem.author || "Unknown",
      startupId: newsItem.startup_id || null,
      hasImage: newsItem.has_image || false,
      imagePath: newsItem.image_path || null,
      // Use image_url if it contains base64 data, otherwise fallback to constructed URL from image_path
      fullImageUrl: newsItem.has_image ? (
        newsItem.image_url && newsItem.image_url.startsWith('data:image') 
          ? newsItem.image_url 
          : newsItem.image_path ? getNewsImageUrl(newsItem.image_path) : null
      ) : null,
      createdAt: newsItem.created_at || null,
      updatedAt: newsItem.updated_at || null,
    }));

  } catch (error) {
    console.error("Error fetching news:", error);
    throw new Error(`Failed to fetch news: ${error.message}`);
  }
};

/**
 * Get a specific news item by ID
 * @param {number} newsId - The ID of the news item
 * @param {boolean} skipCache - Skip cache for this request
 * @returns {Promise<Object>} Promise that resolves to a news item object
 */
export const getNewsItem = async (newsId, skipCache = false) => {
  try {
    const newsItem = await httpService.get(`/api/jeb/news/${newsId}`, {
      skipCache
    });

    return {
      id: newsItem.id,
      jebId: newsItem.jeb_id || newsItem.id,
      title: newsItem.title || "Title not available",
      content: newsItem.content || "Content not available",
      summary: newsItem.summary || "",
      newsDate: newsItem.news_date || newsItem.created_at,
      location: newsItem.location || "Location not specified",
      category: newsItem.category || "General",
      author: newsItem.author || "Unknown",
      startupId: newsItem.startup_id || null,
      hasImage: newsItem.has_image || false,
      imagePath: newsItem.image_path || null,
      // Use image_url if it contains base64 data, otherwise fallback to constructed URL from image_path
      fullImageUrl: newsItem.has_image ? (
        newsItem.image_url && newsItem.image_url.startsWith('data:image')
          ? newsItem.image_url
          : newsItem.image_path ? getNewsImageUrl(newsItem.image_path) : null
      ) : null,
      createdAt: newsItem.created_at || null,
      updatedAt: newsItem.updated_at || null,
    };

  } catch (error) {
    console.error("Error fetching news item:", error);
    throw new Error(`Failed to fetch news item: ${error.message}`);
  }
};

/**
 * Create a news item (supports image upload)
 * @param {Object} payload
 * @param {string} payload.title
 * @param {string} [payload.content]
 * @param {string} [payload.news_date] - e.g. '2025-09-01'
 * @param {string} [payload.location]
 * @param {string} [payload.category]
 * @param {number} [payload.startup_id]
 * @param {File}   [payload.image]
 */
export const createNews = async (payload) => {
  const formData = new FormData();
  if (payload.title != null) formData.append('title', payload.title);
  if (payload.content != null) formData.append('content', payload.content);
  if (payload.news_date != null) formData.append('news_date', payload.news_date);
  if (payload.location != null) formData.append('location', payload.location);
  if (payload.category != null) formData.append('category', payload.category);
  if (payload.startup_id != null) formData.append('startup_id', String(payload.startup_id));
  if (payload.image instanceof File) formData.append('image', payload.image);

  return httpService.post('/api/jeb/news', formData, {
    isFormData: true,
    invalidatePatterns: [
      /^GET:.*\/api\/jeb\/news.*/
    ]
  });
};

/**
 * Update a news item by jebId (supports image upload)
 * @param {number|string} jebId
 * @param {Object} payload (same fields as create)
 */
export const updateNews = async (jebId, payload) => {
  const formData = new FormData();
  if (payload.title !== undefined) formData.append('title', payload.title);
  if (payload.content !== undefined) formData.append('content', payload.content ?? '');
  if (payload.news_date !== undefined) formData.append('news_date', payload.news_date ?? '');
  if (payload.location !== undefined) formData.append('location', payload.location ?? '');
  if (payload.category !== undefined) formData.append('category', payload.category ?? '');
  if (payload.startup_id !== undefined) formData.append('startup_id', payload.startup_id != null ? String(payload.startup_id) : '');
  if (payload.image instanceof File) formData.append('image', payload.image);

  return httpService.post(`/api/jeb/news/${jebId}`, formData, {
    isFormData: true,
    invalidatePatterns: [
      /^GET:.*\/api\/jeb\/news.*/,
      `GET:/api/jeb/news/${jebId}:`
    ]
  });
};

/**
 * Delete a news item by jebId
 */
export const deleteNews = async (jebId) => {
  return httpService.delete(`/api/jeb/news/${jebId}`, {
    invalidatePatterns: [
      /^GET:.*\/api\/jeb\/news.*/,
      `GET:/api/jeb/news/${jebId}:`
    ]
  });
};
