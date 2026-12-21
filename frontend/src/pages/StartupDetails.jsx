import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CardNav from "../components/CardNav";
import { getStartup } from '../services/userStartupService';
import { updateStartup } from '../services/startupService';
import { useAuth } from '../hooks/useAuth';

const StartupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [startup, setStartup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Options pour les champs select (même que CreateStartup)
  const legalStatusOptions = [
    'SAS', 'SARL', 'SA', 'EURL', 'SNC', 'SCS', 'SCA',
    'GmbH', 'Ltd', 'SpA', 'BV', 'AS', 'Oy', 'Kft'
  ];

  const sectorOptions = [
    'DeepTech', 'FinTech', 'HealthTech', 'EdTech', 'SaaS',
    'Logistics', 'Sustainability', 'AI', 'Blockchain', 'IoT'
  ];

  const maturityOptions = [
    'Idea', 'Prototype', 'MVP', 'Product-Market Fit', 'Scale-up', 'Growth'
  ];

  const projectStatusOptions = [
    'Early Stage', 'Seed', 'Scale-up', 'Growth'
  ];

  const needsOptions = [
    'Funding', 'Mentorship', 'Strategic Partnerships', 'Talent Acquisition'
  ];

  useEffect(() => {
    if (authLoading) return;
    if (isAuthenticated && user?.role === 'founder') {
      loadStartup();
    } else if (!isAuthenticated) {
      setError('Vous devez être connecté pour accéder à cette page.');
      setLoading(false);
    } else {
      setError('Accès restreint aux founders uniquement.');
      setLoading(false);
    }
  }, [id, isAuthenticated, user, authLoading]);

  const loadStartup = async () => {
    setLoading(true);
    try {
      const result = await getStartup(id);

      if (result.success && result.data.imported) {
        setError("Seule l’administration peut modifier une fiche importée.");
      } else if (result.success && result.data.founders?.some(founder => founder.id === user.id)) {
        setStartup(result.data);
        setFormData(result.data);
        setError('');
      } else if (result.success) {
        setError("Vous ne faites pas partie des fondateurs de cette startup.");
      } else {
        setError(result.error);
      }
    } catch {
      setError('Erreur lors du chargement de la startup');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const changes = Object.fromEntries(
        Object.entries(formData).filter(([field, value]) => value !== startup[field])
      );
      if (Object.keys(changes).length) {
        await updateStartup(startup.jeb_id, changes);
        await loadStartup();
      }
      setIsEditing(false);
    } catch (err) {
      const validation = Object.values(err.response?.details ?? err.response?.errors ?? {}).flat();
      setSaveError(validation.join(' ') || err.message || "Impossible d’enregistrer les modifications.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(startup);
    setSaveError('');
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />

        <div className="pt-32 pb-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C174F2]"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !startup) {
    return (
      <div className="min-h-screen bg-white">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />

        <div className="pt-32 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Startup <span className="text-[#C174F2]">Introuvable</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              {error || 'Cette startup n\'existe pas ou vous n\'avez pas les droits pour la consulter.'}
            </p>
            <button
              onClick={() => navigate('/startup')}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retour à mes startups
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <CardNav
        baseColor="#fff"
        menuColor="#333"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        fixed={true}
      />

      <div className="pt-32 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* En-tête */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={() => navigate('/startup')}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className="text-4xl font-bold text-gray-900">
                  {startup.name}
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-purple-700 ring-1 ring-purple-200">
                  {startup.sector}
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  {startup.maturity}
                </span>
              </div>
            </div>

            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Modifier
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {saving ? 'Enregistrement…' : 'Sauvegarder'}
                </button>
              </div>
            )}
          </div>

          {saveError && <p role="alert" className="mb-4 text-red-700">{saveError}</p>}
          {/* Contenu principal */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 space-y-8">
            {/* Informations générales */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Informations générales</h2>

              {!isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Nom</h3>
                    <p className="text-gray-900">{startup.name || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Statut juridique</h3>
                    <p className="text-gray-900">{startup.legal_status || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Secteur</h3>
                    <p className="text-gray-900">{startup.sector || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Maturité</h3>
                    <p className="text-gray-900">{startup.maturity || 'Non renseigné'}</p>
                  </div>
                  {startup.description && (
                    <div className="md:col-span-2">
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Description</h3>
                      <p className="text-gray-900">{startup.description}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Statut juridique</label>
                    <select
                      name="legal_status"
                      value={formData.legal_status || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    >
                      <option value="">Sélectionner un statut</option>
                      {legalStatusOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Secteur *</label>
                    <select
                      name="sector"
                      value={formData.sector || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    >
                      <option value="">Sélectionner un secteur</option>
                      {sectorOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Maturité *</label>
                    <select
                      name="maturity"
                      value={formData.maturity || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    >
                      <option value="">Sélectionner la maturité</option>
                      {maturityOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Coordonnées */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Coordonnées</h2>

              {!isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Email</h3>
                    <p className="text-gray-900">{startup.email || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Téléphone</h3>
                    <p className="text-gray-900">{startup.phone || 'Non renseigné'}</p>
                  </div>
                  {startup.address && (
                    <div className="md:col-span-2">
                      <h3 className="text-sm font-medium text-gray-700 mb-1">Adresse</h3>
                      <p className="text-gray-900">{startup.address}</p>
                    </div>
                  )}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Site web</h3>
                    <p className="text-gray-900">
                      {startup.website ? (
                        <a href={startup.website} target="_blank" rel="noopener noreferrer" className="text-[#C174F2] hover:underline">
                          {startup.website}
                        </a>
                      ) : 'Non renseigné'}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Réseaux sociaux</h3>
                    <p className="text-gray-900">
                      {startup.social_media_url ? (
                        <a href={startup.social_media_url} target="_blank" rel="noopener noreferrer" className="text-[#C174F2] hover:underline">
                          {startup.social_media_url}
                        </a>
                      ) : 'Non renseigné'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Site web</label>
                    <input
                      type="url"
                      name="website"
                      value={formData.website || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Réseaux sociaux</label>
                    <input
                      type="url"
                      name="social_media_url"
                      value={formData.social_media_url || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Statut et besoins */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Statut et besoins</h2>

              {!isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Statut du projet</h3>
                    <p className="text-gray-900">{startup.project_status || 'Non renseigné'}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-1">Principaux besoins</h3>
                    <p className="text-gray-900">{startup.needs || 'Non renseigné'}</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Statut du projet</label>
                    <select
                      name="project_status"
                      value={formData.project_status || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    >
                      <option value="">Sélectionner le statut</option>
                      {projectStatusOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Principaux besoins</label>
                    <select
                      name="needs"
                      value={formData.needs || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                    >
                      <option value="">Sélectionner les besoins</option>
                      {needsOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Fondateurs */}
            {startup.founders && startup.founders.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Fondateurs</h2>
                <div className="space-y-4">
                  {startup.founders.map((founder, index) => (
                    <div key={index} className="flex items-center p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{founder.name}</h3>
                        {founder.role && (
                          <p className="text-sm text-gray-600">{founder.role}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StartupDetails;
