import { API_BASE_URL } from '../config/api';
import httpService from './httpService';

/**
 * Get the full image URL for a user
 * @param {string} imagePath - The image path from the user data
 * @returns {string|null} - Full URL to the image or null if no image path provided
 */
export const getUserImageUrl = (imagePath) => {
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
 * Get all users with optional filters
 * @param {Object} filters - Filter options
 * @param {boolean} skipCache - Skip cache for this request
 * @returns {Promise<Array>} Promise that resolves to an array of users
 */
export const getUsers = async (filters = {}, skipCache = false) => {
  try {
    const { skip, limit, ...otherFilters } = filters;
    
    const queryParams = { ...otherFilters };
    if (skip) queryParams.skip = skip.toString();
    if (limit) queryParams.limit = limit.toString();

    const data = await httpService.get('/api/jeb/users', {
      params: queryParams,
      skipCache
    });

    console.log("Loading data users:")
    console.log(data)

    // Format the data for the UI
    const formattedUsers = Array.isArray(data) ? data : (data.data ? data.data : []);

    return formattedUsers.map(user => ({
      id: user.id,
      jebId: user.jeb_id || user.id,
      name: user.name || "Name not available",
      firstname: user.firstname || "",
      email: user.email || null,
      role: user.role || "Not specified",
      founderId: user.founder_id || null,
      investorId: user.investor_id || null,
      hasImage: user.has_image || false,
      imagePath: user.image_path || null,
      fullImageUrl: user.has_image && user.image_path ? getUserImageUrl(user.image_path) : null,
      createdAt: user.created_at || null,
      updatedAt: user.updated_at || null,
    }));

  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error(`Failed to fetch users: ${error.message}`);
  }
};

/**
 * Get a specific user by ID
 * @param {number} userId - The ID of the user
 * @param {boolean} skipCache - Skip cache for this request
 * @returns {Promise<Object>} Promise that resolves to a user object
 */
export const getUserById = async (userId, skipCache = false) => {
  try {
    const user = await httpService.get(`/api/jeb/users/${userId}`, {
      skipCache
    });

    return {
      id: user.id,
      jebId: user.jeb_id || user.id,
      name: user.name || "Name not available",
      firstname: user.firstname || "",
      email: user.email || null,
      role: user.role || "Not specified",
      founderId: user.founder_id || null,
      investorId: user.investor_id || null,
      hasImage: user.has_image || false,
      imagePath: user.image_path || null,
      imageUrl: user.image_url || null, // Add base64 image data
      fullImageUrl: user.has_image && user.image_path ? getUserImageUrl(user.image_path) : null,
      createdAt: user.created_at || null,
      updatedAt: user.updated_at || null,
    };

  } catch (error) {
    console.error("Error fetching user:", error);
    throw new Error(`Failed to fetch user: ${error.message}`);
  }
};

/**
 * Get a user by email
 * @param {string} email - The email of the user
 * @returns {Promise<Object>} Promise that resolves to a user object
 */
export const getUserByEmail = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/jeb/users/email/${encodeURIComponent(email)}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const user = await response.json();

    return {
      id: user.id,
      jebId: user.jeb_id || user.id,
      name: user.name || "Name not available",
      firstname: user.firstname || "",
      email: user.email || null,
      role: user.role || "Not specified",
      founderId: user.founder_id || null,
      investorId: user.investor_id || null,
      hasImage: user.has_image || false,
      imagePath: user.image_path || null,
      fullImageUrl: user.has_image && user.image_path ? getUserImageUrl(user.image_path) : null,
      createdAt: user.created_at || null,
      updatedAt: user.updated_at || null,
    };

  } catch (error) {
    console.error("Error fetching user by email:", error);
    throw new Error(`Failed to fetch user by email: ${error.message}`);
  }
};

/**
 * Update a user by jebId
 */
export const updateUser = async (jebId, payload) => {
  const response = await fetch(`${API_BASE_URL}/api/jeb/users/${jebId}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to update user: ${response.status} ${text}`);
  }
  return response.json();
};
