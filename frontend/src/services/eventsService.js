import { API_BASE_URL } from '../config/api';

/**
 * Service for fetching events from the JEB API
 */

/**
 * Get the full image URL for an event
 * @param {string} imagePath - The image path from the event data (e.g., "jeb_images/events/1.png")
 * @returns {string|null} - Full URL to the image or null if no image path provided
 */
export const getEventImageUrl = (imagePath) => {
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
 * Get all events with optional filtering and pagination
 * @param {Object} params - Query parameters
 * @param {number} params.skip - Number of items to skip (pagination)
 * @param {number} params.limit - Number of items to return
 * @returns {Promise<Array>} Promise that resolves to an array of events
 */
export const getEvents = async (params = {}) => {
  try {
    const searchParams = new URLSearchParams();

    if (params.skip) searchParams.append('skip', params.skip.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());

    const url = `${API_BASE_URL}/api/jeb/events${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();

    // Format the data for the UI
    const formattedEvents = Array.isArray(data) ? data : [];

    return formattedEvents.map(event => ({
      id: event.id,
      jebId: event.jeb_id || event.id,
      name: event.name || "Event name not available",
      description: event.description || "",
      dates: event.event_date || event.dates || event.created_at,
      event_date: event.event_date || event.dates || event.created_at,
      location: event.location || "Location not specified",
      event_type: event.event_type || "General",
      target_audience: event.target_audience || "All",
      hasImage: event.has_image || false,
      imagePath: event.image_path || null,
      image_url: event.image_url || null,
      fullImageUrl: event.has_image ? (
              event.image_url && event.image_url.startsWith('data:image') 
                ? event.image_url 
                : event.image_path ? getEventImageUrl(event.image_path) : null
            ) : null,
      createdAt: event.created_at || null,
      updatedAt: event.updated_at || null,
    }));

  } catch (error) {
    console.error("Error fetching events:", error);
    throw new Error(`Failed to fetch events: ${error.message}`);
  }
};

/**
 * Get a specific event by ID
 * @param {number} eventId - The ID of the event
 * @returns {Promise<Object>} Promise that resolves to an event object
 */
export const getEvent = async (eventId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/jeb/events/${eventId}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const event = await response.json();

    return {
      id: event.id,
      jebId: event.jeb_id || event.id,
      name: event.name || "Event name not available",
      description: event.description || "",
      dates: event.event_date || event.dates || event.created_at,
      event_date: event.event_date || event.dates || event.created_at,
      location: event.location || "Location not specified",
      event_type: event.event_type || "General",
      target_audience: event.target_audience || "All",
      hasImage: event.has_image || false,
      imagePath: event.image_path || null,
      image_url: event.image_url || null,
      fullImageUrl: event.has_image ? (
              event.image_url && event.image_url.startsWith('data:image') 
                ? event.image_url 
                : event.image_path ? getEventImageUrl(event.image_path) : null
            ) : null,
      createdAt: event.created_at || null,
      updatedAt: event.updated_at || null,
    };

  } catch (error) {
    console.error("Error fetching event:", error);
    throw new Error(`Failed to fetch event: ${error.message}`);
  }
};

/**
 * Create an event (supports image upload)
 */
export const createEvent = async (payload) => {
  const formData = new FormData();
  if (payload.name != null) formData.append('name', payload.name);
  if (payload.description != null) formData.append('description', payload.description);
  if (payload.event_date != null) formData.append('event_date', payload.event_date);
  if (payload.location != null) formData.append('location', payload.location);
  if (payload.event_type != null) formData.append('event_type', payload.event_type);
  if (payload.target_audience != null) formData.append('target_audience', payload.target_audience);
  if (payload.image instanceof File) formData.append('image', payload.image);

  const response = await fetch(`${API_BASE_URL}/api/jeb/events`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to create event: ${response.status} ${text}`);
  }
  return response.json();
};

/**
 * Update an event by jebId (supports image upload)
 */
export const updateEvent = async (jebId, payload) => {
  const formData = new FormData();
  if (payload.name !== undefined) formData.append('name', payload.name ?? '');
  if (payload.description !== undefined) formData.append('description', payload.description ?? '');
  if (payload.event_date !== undefined) formData.append('event_date', payload.event_date ?? '');
  if (payload.location !== undefined) formData.append('location', payload.location ?? '');
  if (payload.event_type !== undefined) formData.append('event_type', payload.event_type ?? '');
  if (payload.target_audience !== undefined) formData.append('target_audience', payload.target_audience ?? '');
  if (payload.image instanceof File) formData.append('image', payload.image);

  const response = await fetch(`${API_BASE_URL}/api/jeb/events/${jebId}`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to update event: ${response.status} ${text}`);
  }
  return response.json();
};

/**
 * Delete an event by jebId
 */
export const deleteEvent = async (jebId) => {
  const response = await fetch(`${API_BASE_URL}/api/jeb/events/${jebId}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Failed to delete event: ${response.status} ${text}`);
  }
  return response.json();
};