import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CardNav from '../components/CardNav';
import StartupForm from '../components/StartupForm';
import UserSelector from '../components/UserSelector';
import { useAuth } from '../hooks/useAuth';
import { getStartups, getStartupById, updateStartup, createStartup, deleteStartup } from '../services/startupService';
import loadingSvg from '../assets/loading.svg';
import Footer from '../sections/Footer';

const AdminStartups = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [startups, setStartups] = useState([]);
  const [filteredStartups, setFilteredStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedMaturity, setSelectedMaturity] = useState('');
  const [currentView, setCurrentView] = useState('list'); // 'list', 'create', 'edit'
  const [currentStartup, setCurrentStartup] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creatingStartup, setCreatingStartup] = useState(null);
  const [selectedFounders, setSelectedFounders] = useState([]);

  useEffect(() => {
    const initializeData = async () => {
      if (authLoading) return;

      // Check if user is admin
      if (!isAuthenticated || user?.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      // Always load startups for list view with fresh data
      console.log('Loading startups for admin view');
      await loadStartups(false); // false = don't use cache

      // Check if we have an ID parameter for editing
      if (id && !isNaN(id)) {
        console.log('Loading startup for edit with ID:', id);
        setCurrentView('edit');
        await loadStartupForEdit(id);
      } else {
        setCurrentView('list');
      }
    };

    initializeData();
  }, [isAuthenticated, user, authLoading, id]);

  const loadStartups = async (useCache = false) => {
    setLoading(true);
    try {
      // For admin pages, skip cache to ensure fresh data
      const data = await getStartups({}, !useCache);
      setStartups(data);
      setFilteredStartups(data);
      setError('');
    } catch (err) {
      setError('Error loading startups');
      console.error('Error loading startups:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter startups based on search and filters
  useEffect(() => {
    let filtered = startups;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(startup =>
        startup.name.toLowerCase().includes(query) ||
        startup.sector.toLowerCase().includes(query) ||
        startup.description.toLowerCase().includes(query) ||
        startup.location.toLowerCase().includes(query)
      );
    }

    if (selectedSector) {
      filtered = filtered.filter(startup => startup.sector === selectedSector);
    }

    if (selectedMaturity) {
      filtered = filtered.filter(startup => startup.maturity === selectedMaturity);
    }

    setFilteredStartups(filtered);
  }, [startups, searchQuery, selectedSector, selectedMaturity]);

  const loadStartupForEdit = async (startupId) => {
    setLoading(true);
    try {
      const startup = await getStartupById(startupId);
      setCurrentStartup(startup);
      
      // Convert existing founders to UserSelector format
      if (startup.founders && Array.isArray(startup.founders)) {
        const foundersAsUsers = startup.founders.map(founder => ({
          id: founder.userId || founder.id || Date.now() + Math.random(), // Fallback ID
          name: founder.name?.split(' ')[0] || '',
          firstname: founder.name?.split(' ')[1] || '',
          email: founder.email || '',
          role: founder.role || 'Founder',
          fullImageUrl: null // Will be loaded from UserSelector
        }));
        setSelectedFounders(foundersAsUsers);
      } else {
        setSelectedFounders([]);
      }
      
      setError('');
    } catch (err) {
      setError('Error loading startup for editing');
      console.error('Error loading startup:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStartup = async (startupId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette startup?')) {
      return;
    }

    try {
      console.log('Deleting startup with ID:', startupId);
      const result = await deleteStartup(startupId);
      console.log('Delete result:', result);
      
      setStartups(prev => prev.filter(s => s.jebId !== startupId));
      setFilteredStartups(prev => prev.filter(s => s.jebId !== startupId));
      alert('Startup supprimée avec succès!');
      
    } catch (err) {
      console.error('Error deleting startup:', err);
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        response: err.response
      });
      alert(`Erreur lors de la suppression de la startup: ${err.message}`);
    }
  };

  const handleEditStartup = (startupId) => {
    navigate(`/admin/startups/${startupId}`);
  };

  const handleCreateStartup = () => {
    console.log('Opening create startup modal...');
    setCreatingStartup({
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
    setIsCreateOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      const dataWithFounders = {
        ...formData,
        founders: selectedFounders.map(founder => ({
          userId: founder.id,
          name: `${founder.name} ${founder.firstname}`,
          email: founder.email,
          role: 'Founder'
        }))
      };
      
      if (currentView === 'edit') {
        const changes = Object.fromEntries(
          Object.entries(formData).filter(([field, value]) => value !== currentStartup[field])
        );
        if (Object.keys(changes).length) await updateStartup(currentStartup.jebId, changes);
        alert('Startup mise à jour avec succès!');
      } else if (currentView === 'create') {
        console.log('Creating startup with data:', dataWithFounders);
        const result = await createStartup(dataWithFounders);
        console.log('Create result:', result);
        alert('Startup créée avec succès!');
      }
      navigate('/admin/startups');
    } catch (err) {
      console.error('Error submitting form:', err);
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        response: err.response
      });
      
      let errorMessage = `Erreur lors de l'enregistrement: ${err.message}`;
      
      // If it's a validation error (422), show specific validation messages
      if (err.status === 422 && err.response && err.response.errors) {
        const validationErrors = Object.entries(err.response.errors)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        errorMessage = `Erreurs de validation:\n${validationErrors}`;
      }
      
      alert(errorMessage);
    } finally {
      setFormLoading(false);
    }
  };

  const handleFormCancel = () => {
    navigate('/admin/startups');
  };

  const handleCloseCreate = () => {
    setIsCreateOpen(false);
    setCreatingStartup(null);
    setSelectedFounders([]);
  };

  const handleCreateFieldChange = (field, value) => {
    setCreatingStartup(prev => ({ ...(prev || {}), [field]: value }));
  };

  const submitCreate = async () => {
    if (!creatingStartup) return;
    setFormLoading(true);
    try {
      const startupWithFounders = {
        ...creatingStartup,
        founders: selectedFounders.map(founder => ({
          userId: founder.id,
          name: `${founder.name} ${founder.firstname}`,
          email: founder.email,
          role: 'Founder'
        }))
      };
      
      console.log('Creating startup with founders:', startupWithFounders);
      const result = await createStartup(startupWithFounders);
      console.log('Create startup result:', result);
      
      await loadStartups(false); // Reload with fresh data
      handleCloseCreate();
      alert('Startup créée avec succès!');
    } catch (err) {
      console.error('Failed to create startup', err);
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        response: err.response
      });
      alert(`Erreur lors de la création de la startup: ${err.message}`);
    } finally {
      setFormLoading(false);
    }
  };

  const getUniqueValues = (key) => {
    return [...new Set(startups.map(startup => startup[key]).filter(Boolean))];
  };

  // Check permissions
  if ((!isAuthenticated || user?.role !== 'admin') && !loading && !authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="pt-20 md:pt-24 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Access <span className="text-[#C174F2]">Restricted</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              You must be logged in as an admin to access this page.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="flex items-center justify-center min-h-[60vh]">
          <img src={loadingSvg} alt="Loading" className="h-12 w-12" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="pt-20 md:pt-24 pb-16 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold text-red-600 mb-4">Error</h1>
            <p className="text-lg text-gray-600 mb-8">{error}</p>
            <button
              onClick={loadStartups}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }


  // Edit view
  if (currentView === 'edit' && currentStartup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="max-w-5xl mx-auto px-4 pt-20 md:pt-24 pb-10">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900">
                Modifier <span className="text-[#C174F2]">{currentStartup.name}</span>
              </h1>
              <p className="text-gray-600 mt-2">
                Modifier les informations de cette startup
              </p>
            </div>

            {/* Founders Selection for Edit */}
            <div className="mb-6 border-b border-gray-200 pb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Fondateurs</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sélectionner les fondateurs
                  </label>
                  <UserSelector
                    selectedUsers={selectedFounders}
                    onSelectionChange={setSelectedFounders}
                    placeholder="Choisir les fondateurs de cette startup..."
                    multiple={true}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Sélectionnez un ou plusieurs utilisateurs qui seront les fondateurs de cette startup.
                  </p>
                </div>
              </div>
            </div>

            <StartupForm
              startup={currentStartup}
              onSubmit={handleFormSubmit}
              onCancel={() => navigate('/admin/startups')}
              isEditing={true}
            />
          </div>
        </div>
      </div>
    );
  }

  // List view
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
      <CardNav
        baseColor="#fff"
        menuColor="#333"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        fixed={true}
      />

      <div className="max-w-7xl mx-auto px-4 pt-20 md:pt-24 pb-10">

        {/* Create Modal */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={handleCloseCreate} />
            <div className="relative z-10 w-full max-w-5xl bg-white rounded-xl shadow-xl border border-gray-200 p-0 mx-4 max-h-[90vh] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    Create a <span className="text-[#C174F2]">Startup</span>
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Add your entrepreneurial project to the platform
                  </p>
                </div>
                <button onClick={handleCloseCreate} className="text-gray-500 hover:text-gray-800 text-xl">✕</button>
              </div>
              <div className="p-6 max-h-[80vh] overflow-y-auto">
                <form className="space-y-6">
                  {/* General Information */}
                  <div className="border-b border-gray-200 pb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">General Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Startup Name *
                        </label>
                        <input
                          type="text"
                          value={creatingStartup?.name || ''}
                          onChange={(e) => handleCreateFieldChange('name', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="Your startup name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Legal Status
                        </label>
                        <select
                          value={creatingStartup?.legalStatus || ''}
                          onChange={(e) => handleCreateFieldChange('legalStatus', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        >
                          <option value="">Select a status</option>
                          <option value="SAS">SAS</option>
                          <option value="SARL">SARL</option>
                          <option value="SA">SA</option>
                          <option value="EURL">EURL</option>
                          <option value="SNC">SNC</option>
                          <option value="SCS">SCS</option>
                          <option value="SCA">SCA</option>
                          <option value="GmbH">GmbH</option>
                          <option value="Ltd">Ltd</option>
                          <option value="SpA">SpA</option>
                          <option value="BV">BV</option>
                          <option value="AS">AS</option>
                          <option value="Oy">Oy</option>
                          <option value="Kft">Kft</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Industry Sector *
                        </label>
                        <select
                          value={creatingStartup?.sector || ''}
                          onChange={(e) => handleCreateFieldChange('sector', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        >
                          <option value="">Select a sector</option>
                          <option value="DeepTech">DeepTech</option>
                          <option value="FinTech">FinTech</option>
                          <option value="HealthTech">HealthTech</option>
                          <option value="EdTech">EdTech</option>
                          <option value="SaaS">SaaS</option>
                          <option value="Logistics">Logistics</option>
                          <option value="Sustainability">Sustainability</option>
                          <option value="AI">AI</option>
                          <option value="Blockchain">Blockchain</option>
                          <option value="IoT">IoT</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maturity Level *
                        </label>
                        <select
                          value={creatingStartup?.maturity || ''}
                          onChange={(e) => handleCreateFieldChange('maturity', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        >
                          <option value="">Select maturity level</option>
                          <option value="Idea">Idea</option>
                          <option value="Prototype">Prototype</option>
                          <option value="MVP">MVP</option>
                          <option value="Product-Market Fit">Product-Market Fit</option>
                          <option value="Scale-up">Scale-up</option>
                          <option value="Growth">Growth</option>
                        </select>
                      </div>
                    </div>

                    <div className="mt-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Description
                      </label>
                      <textarea
                        rows={4}
                        value={creatingStartup?.description || ''}
                        onChange={(e) => handleCreateFieldChange('description', e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        placeholder="Describe your project, vision, and objectives..."
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="border-b border-gray-200 pb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Contact Information</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Contact Email *
                        </label>
                        <input
                          type="email"
                          value={creatingStartup?.email || ''}
                          onChange={(e) => handleCreateFieldChange('email', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="contact@startup.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Phone
                        </label>
                        <input
                          type="tel"
                          value={creatingStartup?.phone || ''}
                          onChange={(e) => handleCreateFieldChange('phone', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="+33 1 23 45 67 89"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Address
                        </label>
                        <input
                          type="text"
                          value={creatingStartup?.address || ''}
                          onChange={(e) => handleCreateFieldChange('address', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="123 Innovation Street, 75001 Paris, France"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Website
                        </label>
                        <input
                          type="url"
                          value={creatingStartup?.website || ''}
                          onChange={(e) => handleCreateFieldChange('website', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="https://www.startup.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Social Media
                        </label>
                        <input
                          type="url"
                          value={creatingStartup?.socialMedia || ''}
                          onChange={(e) => handleCreateFieldChange('socialMedia', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                          placeholder="https://linkedin.com/company/startup"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Status and Needs */}
                  <div className="border-b border-gray-200 pb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Status and Needs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Project Status
                        </label>
                        <select
                          value={creatingStartup?.projectStatus || ''}
                          onChange={(e) => handleCreateFieldChange('projectStatus', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        >
                          <option value="">Select status</option>
                          <option value="Early Stage">Early Stage</option>
                          <option value="Seed">Seed</option>
                          <option value="Scale-up">Scale-up</option>
                          <option value="Growth">Growth</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Main Needs
                        </label>
                        <select
                          value={creatingStartup?.needs || ''}
                          onChange={(e) => handleCreateFieldChange('needs', e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                        >
                          <option value="">Select needs</option>
                          <option value="Funding">Funding</option>
                          <option value="Mentorship">Mentorship</option>
                          <option value="Strategic Partnerships">Strategic Partnerships</option>
                          <option value="Talent Acquisition">Talent Acquisition</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Founders Selection */}
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Fondateurs</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sélectionner les fondateurs *
                        </label>
                        <UserSelector
                          selectedUsers={selectedFounders}
                          onSelectionChange={setSelectedFounders}
                          placeholder="Choisir les fondateurs de cette startup..."
                          multiple={true}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Sélectionnez un ou plusieurs utilisateurs qui seront les fondateurs de cette startup.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-6">
                    <button 
                      type="button"
                      onClick={handleCloseCreate} 
                      className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-lg hover:bg-gray-50 transition-colors"
                      disabled={formLoading}
                    >
                      Cancel
                    </button>
                    <button 
                      type="button"
                      onClick={submitCreate} 
                      disabled={formLoading}
                      className="flex-1 bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {formLoading ? 'Creating...' : 'Create Startup'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate('/admin')}
                className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Dashboard
              </button>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Manage <span className="text-[#C174F2]">Startups</span>
              </h1>
              <p className="text-lg text-gray-600">
                View and manage all startups in the platform
              </p>
            </div>
            <button
              onClick={handleCreateStartup}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Startup
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search startups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              />
            </div>

            {/* Sector Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sector</label>
              <select
                value={selectedSector}
                onChange={(e) => setSelectedSector(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Sectors</option>
                {getUniqueValues('sector').map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>

            {/* Maturity Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Maturity</label>
              <select
                value={selectedMaturity}
                onChange={(e) => setSelectedMaturity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Maturity Levels</option>
                {getUniqueValues('maturity').map(maturity => (
                  <option key={maturity} value={maturity}>{maturity}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-600">
            Showing {filteredStartups.length} of {startups.length} startups
          </p>
        </div>

        {/* Startups List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {filteredStartups.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No startups found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filter criteria.</p>
              <button
                onClick={handleCreateStartup}
                className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                Create First Startup
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Startup
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sector
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Maturity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStartups.map((startup) => (
                    <tr key={startup.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={startup.image || 'https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp'}
                              alt={startup.name}
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{startup.name}</div>
                            <div className="text-sm text-gray-500">{startup.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {startup.sector}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {startup.maturity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {startup.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleEditStartup(startup.jebId)}
                            className="text-[#C174F2] hover:text-[#A85FD9]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteStartup(startup.jebId)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminStartups;
