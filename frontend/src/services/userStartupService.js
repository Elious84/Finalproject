import axios from 'axios';
import { API_BASE_URL } from '../config/api';

/**
 * Service pour gérer les startups d'un utilisateur
 */

// Récupérer les startups d'un utilisateur spécifique
export const getStartupsByFounder = async (userId, search = '', skip = 0, limit = 100) => {
  try {
    const params = {
      skip,
      limit,
      ...(search && { search })
    };

    const response = await axios.get(`${API_BASE_URL}/api/jeb/founders/${userId}/startups`, {
      params
    });

    return {
      success: true,
      data: response.data || []
    };
  } catch (error) {
    console.error('Error fetching user startups:', error);
    return {
      success: false,
      error: error.response?.data?.error || 'Erreur lors de la récupération des startups'
    };
  }
};

// Récupérer une startup spécifique
export const getStartup = async (startupId) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/jeb/startups/${startupId}`);

    return {
      success: true,
      data: response.data
    };
  } catch (error) {
    console.error('Error fetching startup:', error);
    return {
      success: false,
      error: error.response?.data?.error || 'Erreur lors de la récupération de la startup'
    };
  }
};

// Créer une nouvelle startup
export const createStartup = async (startupData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/jeb/startups`, startupData);

    return {
      success: true,
      data: response.data.data
    };
  } catch (error) {
    console.error('Error creating startup:', error);
    return {
      success: false,
      error: error.response?.data?.error || 'Erreur lors de la création de la startup',
      errors: error.response?.data?.errors || {}
    };
  }
};