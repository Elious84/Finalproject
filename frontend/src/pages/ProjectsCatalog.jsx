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

const ProjectsCatalog = () => {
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
      refreshInterval: 300000, // Refresh every 5 minutes
      onSuccess: (data) => {
        console.log(`Loaded ${data.length} startups`);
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
    if (isLoading || !allStartups || !Array.isArray(allStartups)) {
      return [];
    }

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
  }, [searchQuery, selectedSectors, selectedMaturity, selectedLocations, allStartups, isLoading]);

  // Memoized filter options
  const filterOptions = useMemo(() => {
    if (isLoading || !allStartups || !Array.isArray(allStartups)) {
      return {
        sectors: [],
        locations: [],
        maturity: []
      };
    }
    
    return {
      sectors: Array.from(new Set(allStartups.flatMap(s => s.sector ? [s.sector] : []))),
      locations: Array.from(new Set(allStartups.flatMap(s => {
        const location = (s.location || '').toString().toLowerCase();
        const lastToken = location.split(' ').filter(Boolean).pop();
        return lastToken ? [lastToken] : [];
      }))),
      maturity: Array.from(new Set(allStartups.flatMap(s => s.maturity ? [s.maturity] : [])))
    };
  }, [allStartups, isLoading]);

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



  const handleContactFounder = (founder) => {
    if (!currentUser) {
      // Redirect to login if not authenticated (only in production)
      if (process.env.NODE_ENV !== 'development') {
        navigate('/login');
        return;
      }
      // In development, use mock user
      setCurrentUser(mockCurrentUser);
    }
    setSelectedFounder(founder);
    setIsModalOpen(true);
  };

  const handleConversationStarted = (conversation) => {
    // Redirect to messages page with the new conversation
    navigate(`/messages?conversation=${conversation.id}`);
  };

  return (
    <div className='bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10'>
      <CardNav
        logo="JEB"
        logoAlt="JEB"
        baseColor="#fff"
        menuColor="#000"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        ease="power3.out"
        fixed={true}
      />
      <div className="max-w-6xl mx-auto px-4 pt-24 pb-10">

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

        <div className=''>
          <h1 className='text-4xl font-bold tracking-tight text-gray-900 mb-8'>
            Explore bold ideas, connect with visionary founders, and find the project that matches your <span className='text-[#C174F2]'>ambitions</span>.
          </h1>

          {/* Search Bar */}
          <div className='max-w-2xl mb-8'>
            <div className='relative'>
              <div className='absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'>
                <svg className='h-5 w-5 text-gray-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
                </svg>
              </div>
              <input
                type='text'
                placeholder='Search for projects, sectors, or founders...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-[#C174F2] focus:border-[#C174F2] sm:text-lg text-sm'
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className='absolute inset-y-0 right-0 pr-3 flex items-center'
                >
                  <svg className='h-4 w-4 text-gray-400 hover:text-gray-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                    <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div className='flex items-center justify-start gap-5 flex-wrap'>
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
          </div>
        </div>

        <div className='pt-8'>
          {isLoading ? (
            <div className='flex items-center justify-center min-h-[60vh]'>
              <img src={loadingSvg} alt="Loading" className='h-12 w-12' />
            </div>
          ) : error ? (
            <p className='text-gray-700 text-lg'>{`Error: ${error}`}</p>
          ) : (
            <p className='text-gray-700 text-lg'>{`${filteredStartups.length} startups found.`}</p>
          )}
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6'>
          {filteredStartups.map((startup) => (
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm hover:shadow-md  hover:shadow-[#C174F2] transition-all " key={startup.id}>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-gray-900">{startup.name}</h2>

                <div className="flex flex-wrap gap-2 mb-3 mt-2">
                  {startup.sector && (
                    <span className="inline-flex items-center rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-purple-200">
                      {startup.sector}
                    </span>
                  )}
                </div>

                <p className="text-gray-700 text-sm line-clamp-4">
                  {startup.description}
                </p>

                <div className="grid grid-cols-2 gap-3 my-4 text-xs">
                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-600 font-medium">Location</span>
                    </div>
                    <p className="text-gray-900 truncate">{startup.location}</p>
                  </div>

                  <div className="rounded-lg border border-gray-100 bg-gray-50 p-2">
                    <div className="flex items-center gap-1 mb-1">
                      <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-gray-600 font-medium">Maturity</span>
                    </div>
                    <p className="text-gray-900">{startup.maturity}</p>
                  </div>
                </div>

                <div className="flex items-end justify-between">
                  <div className="flex gap-2 flex-col">
                    {Array.isArray(startup.founders) && startup.founders.map((founder, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="text-gray-900 text-sm font-medium">
                          {typeof founder === 'string' ? founder : founder?.name}
                        </span>
                        {typeof founder === 'object' && founder?.id && (
                          <button
                            onClick={() => handleContactFounder(founder)}
                            className="ml-2 text-xs text-[#C174F2] hover:text-[#CB90F1] hover:underline transition-colors"
                          >
                            Contacter
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {startup.jebId ? (
                    <a href={"/projects/" + startup.jebId} className="text-[#C174F2] hover:underline text-sm font-medium">
                      See more
                    </a>
                  ) : (
                    <span className="text-gray-400 text-sm font-medium">
                      Details unavailable
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Start Conversation Modal */}
      <StartConversationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        founder={selectedFounder}
        onConversationStarted={handleConversationStarted}
      />

      <Footer />
    </div>
  )
}

export default ProjectsCatalog