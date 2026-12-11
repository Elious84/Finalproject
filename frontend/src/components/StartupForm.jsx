import React, { useState, useEffect } from 'react';

const StartupForm = ({ startup, onSubmit, onCancel, isEditing = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sector: '',
    maturity: '',
    address: '',
    email: '',
    phone: '',
    website: '',
    socialMedia: '',
    legalStatus: '',
    projectStatus: '',
    needs: '',
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (startup && isEditing) {
      setFormData({
        name: startup.name || '',
        description: startup.description || '',
        sector: startup.sector || '',
        maturity: startup.maturity || '',
        address: startup.address || '',
        email: startup.email || '',
        phone: startup.phone || '',
        website: startup.website || '',
        socialMedia: startup.socialMedia || '',
        legalStatus: startup.legalStatus || '',
        projectStatus: startup.projectStatus || '',
        needs: startup.needs || '',
      });
    }
  }, [startup, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom de la startup est requis';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'La description est requise';
    }
    
    if (!formData.sector.trim()) {
      newErrors.sector = 'Le secteur est requis';
    }
    
    if (!formData.maturity.trim()) {
      newErrors.maturity = 'Le niveau de maturité est requis';
    }
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format email invalide';
    }
    
    if (formData.website && !/^https?:\/\/.+/.test(formData.website)) {
      newErrors.website = 'L\'URL doit commencer par http:// ou https://';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const sectorOptions = [
    'Technologie',
    'Santé',
    'Finance',
    'E-commerce',
    'Education',
    'Environnement',
    'Agriculture',
    'Transport',
    'Immobilier',
    'Autre'
  ];

  const maturityOptions = [
    'Idée',
    'Prototype',
    'MVP',
    'Early Stage',
    'Growth',
    'Scale-up'
  ];

  const statusOptions = [
    'Actif',
    'En développement',
    'En pause',
    'Fermé'
  ];

  const legalStatusOptions = [
    'SAS',
    'SARL',
    'EURL',
    'Auto-entrepreneur',
    'Association',
    'Non défini'
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nom */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Nom de la startup *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Nom de la startup"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="contact@startup.com"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        {/* Secteur */}
        <div>
          <label htmlFor="sector" className="block text-sm font-medium text-gray-700 mb-2">
            Secteur *
          </label>
          <select
            id="sector"
            name="sector"
            value={formData.sector}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
              errors.sector ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Sélectionner un secteur</option>
            {sectorOptions.map(sector => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>
          {errors.sector && <p className="text-red-500 text-sm mt-1">{errors.sector}</p>}
        </div>

        {/* Maturité */}
        <div>
          <label htmlFor="maturity" className="block text-sm font-medium text-gray-700 mb-2">
            Niveau de maturité *
          </label>
          <select
            id="maturity"
            name="maturity"
            value={formData.maturity}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
              errors.maturity ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Sélectionner un niveau</option>
            {maturityOptions.map(maturity => (
              <option key={maturity} value={maturity}>{maturity}</option>
            ))}
          </select>
          {errors.maturity && <p className="text-red-500 text-sm mt-1">{errors.maturity}</p>}
        </div>

        {/* Adresse */}
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Adresse
          </label>
          <input
            type="text"
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
            placeholder="Adresse complète"
          />
        </div>

        {/* Téléphone */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
            Téléphone
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
            placeholder="+33 1 23 45 67 89"
          />
        </div>

        {/* Site web */}
        <div>
          <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-2">
            Site web
          </label>
          <input
            type="url"
            id="website"
            name="website"
            value={formData.website}
            onChange={handleChange}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
              errors.website ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="https://www.startup.com"
          />
          {errors.website && <p className="text-red-500 text-sm mt-1">{errors.website}</p>}
        </div>

        {/* Réseaux sociaux */}
        <div>
          <label htmlFor="socialMedia" className="block text-sm font-medium text-gray-700 mb-2">
            Réseaux sociaux
          </label>
          <input
            type="url"
            id="socialMedia"
            name="socialMedia"
            value={formData.socialMedia}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
            placeholder="https://linkedin.com/company/startup"
          />
        </div>

        {/* Statut légal */}
        <div>
          <label htmlFor="legalStatus" className="block text-sm font-medium text-gray-700 mb-2">
            Statut légal
          </label>
          <select
            id="legalStatus"
            name="legalStatus"
            value={formData.legalStatus}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
          >
            <option value="">Sélectionner un statut</option>
            {legalStatusOptions.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>

        {/* Statut projet */}
        <div>
          <label htmlFor="projectStatus" className="block text-sm font-medium text-gray-700 mb-2">
            Statut du projet
          </label>
          <select
            id="projectStatus"
            name="projectStatus"
            value={formData.projectStatus}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
          >
            <option value="">Sélectionner un statut</option>
            {statusOptions.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={formData.description}
          onChange={handleChange}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent ${
            errors.description ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Description détaillée de la startup..."
        />
        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
      </div>

      {/* Besoins */}
      <div>
        <label htmlFor="needs" className="block text-sm font-medium text-gray-700 mb-2">
          Besoins
        </label>
        <textarea
          id="needs"
          name="needs"
          rows={3}
          value={formData.needs}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
          placeholder="Décrivez les besoins de la startup..."
        />
      </div>

      {/* Boutons */}
      <div className="flex items-center justify-end space-x-3 pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          disabled={loading}
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#C174F2] hover:bg-[#CB90F1] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {loading && (
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          {loading ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Créer')}
        </button>
      </div>
    </form>
  );
};

export default StartupForm;