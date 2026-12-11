import { API_BASE_URL } from '../config/api';

/**
 * Get the full image URL for an investor
 * @param {string} imagePath - The image path from the investor data
 * @returns {string|null} - Full URL to the image or null if no image path provided
 */
export const getInvestorImageUrl = (imagePath) => {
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
 * Get all investors with optional filters
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} Promise that resolves to an array of investors
 */
export const getInvestors = async (filters = {}) => {
  try {
    const searchParams = new URLSearchParams();

    if (filters.skip) searchParams.append('skip', filters.skip.toString());
    if (filters.limit) searchParams.append('limit', filters.limit.toString());

    const url = `${API_BASE_URL}/api/jeb/investors${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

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
    const formattedInvestors = Array.isArray(data) ? data : (data.data ? data.data : []);

    return formattedInvestors.map(investor => ({
      id: investor.id,
      jebId: investor.jeb_id || investor.id,
      name: investor.name || "Name not available",
      description: investor.description || "Description not available",
      legalStatus: investor.legal_status || "Not specified",
      address: investor.address || "Address not specified",
      email: investor.email || null,
      phone: investor.phone || null,
      investorType: investor.investor_type || "Not specified",
      investmentFocus: investor.investment_focus || "Not specified",
      hasImage: investor.has_image || false,
      imagePath: investor.image_path || null,
      fullImageUrl: investor.has_image ? (
        investor.image_url && investor.image_url.startsWith('data:image') 
          ? investor.image_url 
          : investor.image_path ? getInvestorImageUrl(investor.image_path) : null
      ) : null,
      createdAt: investor.created_at || null,
      updatedAt: investor.updated_at || null,
    }));

  } catch (error) {
    console.error("Error fetching investors:", error);
    throw new Error(`Failed to fetch investors: ${error.message}`);
  }
};

/**
 * Get a specific investor by ID
 * @param {number} investorId - The ID of the investor
 * @returns {Promise<Object>} Promise that resolves to an investor object
 */
export const getInvestorById = async (investorId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/jeb/investors/${investorId}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const investor = await response.json();

    return {
      id: investor.id,
      jebId: investor.jeb_id || investor.id,
      name: investor.name || "Name not available",
      description: investor.description || "Description not available",
      legalStatus: investor.legal_status || "Not specified",
      address: investor.address || "Address not specified",
      email: investor.email || null,
      phone: investor.phone || null,
      investorType: investor.investor_type || "Not specified",
      investmentFocus: investor.investment_focus || "Not specified",
      hasImage: investor.has_image || false,
      imagePath: investor.image_path || null,
      fullImageUrl: investor.has_image ? (
        investor.image_url && investor.image_url.startsWith('data:image') 
          ? investor.image_url 
          : investor.image_path ? getInvestorImageUrl(investor.image_path) : null
      ) : null,
      createdAt: investor.created_at || null,
      updatedAt: investor.updated_at || null,
    };

  } catch (error) {
    console.error("Error fetching investor:", error);
    throw new Error(`Failed to fetch investor: ${error.message}`);
  }
};
