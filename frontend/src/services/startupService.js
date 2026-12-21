import { API_BASE_URL } from "../config/api";
import httpService from './httpService';

/**
 * Service pour gérer les appels API liés aux startups avec cache
 */

/**
 * Récupère la liste de toutes les startups depuis l'API
 * @param {Object} filters - Filtres optionnels (sector, maturity, location, search)
 * @param {boolean} skipCache - Skip cache for this request
 * @returns {Promise<Array>} - Liste des startups avec données formatées
 */
export const getStartups = async (filters = {}, skipCache = false) => {
  try {
    const { search, sector, maturity, location, ...otherFilters } = filters;

    // Construction des paramètres de requête
    const queryParams = { ...otherFilters };

    if (search) queryParams.search = search;
    if (sector && sector.length > 0) queryParams.sector = sector.join(',');
    if (maturity && maturity.length > 0) queryParams.maturity = maturity.join(',');
    if (location && location.length > 0) queryParams.location = location.join(',');

    console.log('startupService: Making cached request with params:', queryParams);

    const data = await httpService.get('/api/jeb/startups', {
      params: queryParams,
      skipCache
    });

    console.log('startupService: Raw data received:', data);

    // Formatage des données pour l'UI
    const formattedStartups = Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : [];
    console.log('startupService: Formatted startups count:', formattedStartups.length);

    return formattedStartups.map(startup => ({
      id: startup.id,
      imported: startup.imported,
      jebId: startup.jeb_id || startup.id,
      name: startup.name || startup.startup_name || "Nom non disponible",
      description: startup.description || "Description non disponible",
      sector: startup.sector || startup.industry || "Non spécifié",
      maturity: startup.maturity || startup.stage || "Non spécifié",
      location: startup.address || startup.location || "Non spécifié",
      website: startup.website_url || startup.website || null,
      socialMedia: startup.social_media_url || startup.linkedin || startup.twitter || null,
      email: startup.email || null,
      phone: startup.phone || null,
      legalStatus: startup.legal_status || startup.status_legal || "Non spécifié",
      projectStatus: startup.project_status || startup.status || "Non spécifié",
      needs: startup.needs || "Non spécifié",
      createdAt: startup.created_at || startup.updated_at || null,
      founders: Array.isArray(startup.founders_data)
        ? startup.founders_data.map(founder => ({
            id: founder.id ?? founder.user_id ?? founder.userId ?? founder.jeb_id ?? null,
            name: founder.name || founder.full_name || "Nom non disponible",
            role: founder.role || founder.title || "Rôle non spécifié",
            linkedin: founder.linkedin || founder.linkedin_url || null,
          }))
        : Array.isArray(startup.founders)
        ? startup.founders.map(f => ({
            id: f.id ?? f.user_id ?? f.userId ?? f.jeb_id ?? null,
            name: f.name || f.full_name || "Nom non disponible",
            role: f.role || f.title || "Rôle non spécifié",
            linkedin: f.linkedin || f.linkedin_url || null,
          }))
        : [],
      // Image handling - construct proper URL from database path
      image: startup.has_image && startup.image_path
        ? (startup.image_path.startsWith('http')
           ? startup.image_path
           : `${API_BASE_URL}/storage/${startup.image_path}`)
        : "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"
    }));

  } catch (error) {
    console.error("Erreur lors de la récupération des startups:", error);
    throw error;
  }
};

/**
 * Récupère une startup spécifique par son ID
 * @param {number} id - ID de la startup
 * @param {boolean} skipCache - Skip cache for this request
 * @returns {Promise<Object>} - Données de la startup formatées
 */
export const getStartupById = async (id, skipCache = false) => {
  try {
    const data = await httpService.get(`/api/jeb/startups/${id}`, {
      skipCache
    });

    // Formatage des données comme dans l'exemple de votre collègue
    return {
      id: data.id || id,
      imported: data.imported,
      jebId: data.jeb_id || data.id,
      name: data.name || data.startup_name || "",
      description: data.description || "",
      createdAt: data.created_at || data.updated_at || null,
      legalStatus: data.legal_status || data.status_legal || "",
      projectStatus: data.project_status || data.status || "",
      maturity: data.maturity || data.stage || "",
      sector: data.sector || data.industry || "",
      needs: data.needs || "",
      address: data.address || data.location || "",
      email: data.email || "",
      phone: data.phone || "",
      website: data.website_url || data.website || "",
      socialMedia: data.social_media_url || data.linkedin || data.twitter || "",
      // Image handling - construct proper URL from database path
      image: data.has_image && data.image_path
        ? (data.image_path.startsWith('http')
           ? data.image_path
           : `${API_BASE_URL}/storage/${data.image_path}`)
        : "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp",
      founders: Array.isArray(data.founders_data)
        ? data.founders_data.map(f => ({
            name: f.name || f.full_name || "",
            role: f.role || f.title || "",
            linkedin: f.linkedin || f.linkedin_url || "",
          }))
        : Array.isArray(data.founders)
        ? data.founders
        : [],
    };

  } catch (error) {
    console.error("Erreur lors de la récupération de la startup:", error);
    throw error;
  }
};

/**
 * Met à jour une startup existante
 * @param {number} id - ID de la startup
 * @param {Object} startupData - Données de la startup à mettre à jour
 * @returns {Promise<Object>} - Données de la startup mise à jour
 */
export const updateStartup = async (id, startupData) => {
  try {
    const data = await httpService.put(`/api/jeb/startups/${id}`, startupData, {
      invalidatePatterns: [
        /^GET:.*\/api\/jeb\/startups.*/,
        `GET:/api/jeb/startups/${id}:`,
        /^GET:.*\/api\/jeb\/user-startups.*/
      ]
    });

    return data;

  } catch (error) {
    console.error("Erreur lors de la mise à jour de la startup:", error);
    throw error;
  }
};

/**
 * Crée une nouvelle startup
 * @param {Object} startupData - Données de la startup à créer
 * @returns {Promise<Object>} - Données de la startup créée
 */
export const createStartup = async (startupData) => {
  try {
    console.log('createStartup: Sending data to API:', startupData);
    
    const data = await httpService.post('/api/jeb/startups', startupData, {
      invalidatePatterns: [
        /^GET:.*\/api\/jeb\/startups.*/,
        /^GET:.*\/api\/jeb\/user-startups.*/
      ]
    });

    console.log('createStartup: Received response:', data);
    return data;

  } catch (error) {
    console.error("Erreur lors de la création de la startup:", error);
    console.error("Error details:", {
      message: error.message,
      status: error.status,
      response: error.response
    });
    throw error;
  }
};

/**
 * Supprime une startup
 * @param {number} id - ID de la startup à supprimer
 * @returns {Promise<boolean>} - True si la suppression a réussi
 */
export const deleteStartup = async (id) => {
  try {
    await httpService.delete(`/api/jeb/startups/${id}`, {
      invalidatePatterns: [
        /^GET:.*\/api\/jeb\/startups.*/,
        `GET:/api/jeb/startups/${id}:`,
        /^GET:.*\/api\/jeb\/user-startups.*/
      ]
    });

    return true;

  } catch (error) {
    console.error("Erreur lors de la suppression de la startup:", error);
    throw error;
  }
};
