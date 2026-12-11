import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import CardNav from '../components/CardNav'
import MultiCheckboxFilter from '../components/MultiCheckboxFilter';
import Footer from '../sections/Footer';
import StartConversationModal from '../components/StartConversationModal';
import { getStartups } from '../services/startupService';
import { useCachedApi, useCache } from '../hooks/useCache';
import { useAdminCheck } from '../hooks/useAdminCheck';
import loadingSvg from '../assets/loading.svg'
import { mockCurrentUser } from '../data/mockData'

const ProjectsCatalogCached = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { stats } = useCache();
  const isAdmin = useAdminCheck();

  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSectors, setSelectedSectors] = useState([]);
  const [selectedMaturity, setSelectedMaturity] = useState([]);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFounder, setSelectedFounder] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Use cached API hook for startups
  const {
    data: allStartups = [],
    loading: isLoading,
    error,
    refetch: refetchStartups
  } = useCachedApi(
    () => getStartups({}),
    [], // Dependencies - empty means only fetch once
    {
      autoRefresh: true,      // Auto-refresh data
      refreshInterval: 60000, // Refresh every minute
      onSuccess: (data) => {
        console.log(`Loaded ${data.length} startups from cache/API`);
      },
      onError: (err) => {
        console.error('Error loading startups:', err);
      }
    }
  );

  // Initialize current user
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (user) {
      try {
        setCurrentUser(JSON.parse(user));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    } else if (process.env.NODE_ENV === 'development') {
      setCurrentUser(mockCurrentUser);
    }
  }, []);

  // Memoized filtered startups for better performance
  const filteredStartups = useMemo(() => {
    const normalize = (value) => (value || '').toString().toLowerCase();

    return allStartups.filter((s) => {
      const matchesSector = selectedSectors.length === 0 || selectedSectors.includes(s.sector);
      const matchesMaturity = selectedMaturity.length === 0 || selectedMaturity.includes(s.maturity);

      const locationToken = normalize(s.location).split(' ').filter(Boolean).pop() || '';
      const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(locationToken);

      const q = normalize(searchQuery);
      if (!q) {
        return matchesSector && matchesMaturity && matchesLocation;
      }

      const haystacks = [
        normalize(s.name),
        normalize(s.sector),
        normalize(s.maturity),
        normalize(s.location),
        normalize(s.description),
        ...(Array.isArray(s.founders)
          ? s.founders.map((f) => normalize(typeof f === 'string' ? f : f?.name))
          : []),
      ];

      const matchesSearch = haystacks.some((h) => h && h.includes(q));
      return matchesSector && matchesMaturity && matchesLocation && matchesSearch;
    });
  }, [searchQuery, selectedSectors, selectedMaturity, selectedLocations, allStartups]);

  // Memoized filter options
  const filterOptions = useMemo(() => ({
    sectors: Array.from(new Set(allStartups.flatMap(s => s.sector ? [s.sector] : []))),
    locations: Array.from(new Set(allStartups.flatMap(s => {
      const location = (s.location || '').toString().toLowerCase();
      const lastToken = location.split(' ').filter(Boolean).pop();
      return lastToken ? [lastToken] : [];
    }))),
    maturity: Array.from(new Set(allStartups.flatMap(s => s.maturity ? [s.maturity] : [])))
  }), [allStartups]);

  const handleConversationStart = (founder) => {
    if (!currentUser) {
      console.warn('No current user available for conversation');
      return;
    }
    setSelectedFounder(founder);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    refetchStartups();
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <CardNav fixed={true} />
        <div className="container mx-auto px-4 py-8 text-center pt-24">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-red-800 mb-2">
              Erreur lors du chargement
            </h2>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={handleRefresh}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            >
              Réessayer
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <CardNav fixed={true} />

      <div className="container mx-auto px-4 py-8 pt-24">
        {/* Header with cache stats (admin only) */}
        {isAdmin && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                Cache: {stats.hitRate} hit rate | {stats.cacheSize} entries | {stats.memoryUsage}
              </span>
              <button
                onClick={handleRefresh}
                className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
              >
                Force Refresh
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar with filters */}
          <div className="lg:w-1/4">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Filtres</h2>

              {/* Search */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recherche
                </label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Nom, secteur, description..."
                />
              </div>

              {/* Filters */}
              <MultiCheckboxFilter
                title="Secteurs"
                options={filterOptions.sectors}
                selectedOptions={selectedSectors}
                onChange={setSelectedSectors}
              />

              <MultiCheckboxFilter
                title="Maturité"
                options={filterOptions.maturity}
                selectedOptions={selectedMaturity}
                onChange={setSelectedMaturity}
              />

              <MultiCheckboxFilter
                title="Localisation"
                options={filterOptions.locations}
                selectedOptions={selectedLocations}
                onChange={setSelectedLocations}
              />

              {/* Results count */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  {filteredStartups.length} startup{filteredStartups.length !== 1 ? 's' : ''} trouvée{filteredStartups.length !== 1 ? 's' : ''}
                </p>
                {allStartups.length !== filteredStartups.length && (
                  <p className="text-xs text-gray-500">
                    sur {allStartups.length} au total
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:w-3/4">
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <img src={loadingSvg} alt="Chargement..." className="w-8 h-8 animate-spin" />
                <span className="ml-3 text-gray-600">Chargement des startups...</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStartups.map((startup) => (
                  <div key={startup.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-w-16 aspect-h-9">
                      <img
                        src={startup.image}
                        alt={startup.name}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.src = "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp";
                        }}
                      />
                    </div>

                    <div className="p-6">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                        {startup.name}
                      </h3>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                        {startup.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {startup.sector}
                        </span>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          {startup.maturity}
                        </span>
                      </div>

                      <div className="flex justify-between items-center">
                        {startup.jebId ? (
                          <button
                            onClick={() => navigate(`/projects/${startup.jebId}`)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm transition-colors"
                          >
                            Voir détails
                          </button>
                        ) : (
                          <span className="bg-gray-400 text-white px-4 py-2 rounded text-sm cursor-not-allowed">
                            Détails indisponibles
                          </span>
                        )}

                        {startup.founders && startup.founders.length > 0 && (
                          <button
                            onClick={() => handleConversationStart(startup.founders[0])}
                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded text-xs transition-colors"
                          >
                            Contacter
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!isLoading && filteredStartups.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  Aucune startup trouvée avec ces critères
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSectors([]);
                    setSelectedMaturity([]);
                    setSelectedLocations([]);
                  }}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />

      {/* Conversation Modal */}
      {isModalOpen && selectedFounder && currentUser && (
        <StartConversationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          founder={selectedFounder}
          currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default ProjectsCatalogCached;
