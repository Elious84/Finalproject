import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CardNav from "../components/CardNav";
import { getStartupsByFounder } from '../services/userStartupService';
import { useAuth } from '../hooks/useAuth';

const Startup = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [startups, setStartups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const initializeData = async () => {
      if (authLoading) return;
      if (!isAuthenticated || user?.role !== 'founder') {
        setError('You must be logged in as a founder to access this page.');
        setLoading(false);
        return;
      }
      console.log('User data:', user);
      if (!user.id) {
        setError('No user ID found. Please contact support.');
        setLoading(false);
        return;
      }

      await loadStartups(user.id);
    };

    initializeData();
  }, [isAuthenticated, user, authLoading]);

  const loadStartups = async (founderId, search = '') => {
    setLoading(true);
    try {
      const result = await getStartupsByFounder(founderId, search);

      if (result.success) {
        setStartups(result.data);
        setError('');
      } else {
        setError(result.error);
        setStartups([]);
      }
    } catch (err) {
      setError('Error loading startups');
      setStartups([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (user?.id) {
      await loadStartups(user.id, searchTerm);
    }
  };

  const handleStartupClick = (startupId) => {
    navigate(`/startup/${startupId}`);
  };

  const handleCreateStartup = () => {
    navigate('/startup/create');
  };

  if ((!isAuthenticated || user?.role !== 'founder') && !loading && !authLoading) {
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
              Access <span className="text-[#C174F2]">Restricted</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              You must be logged in as a founder to access this page.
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
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              My <span className="text-[#C174F2]">Startups</span>
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Manage and track the progress of your entrepreneurial projects
            </p>
          </div>

          {/* Search bar and create button */}
          <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for a startup..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] outline-none"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </form>

            <button
              onClick={handleCreateStartup}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create a startup
            </button>
          </div>

          {/* Error messages */}
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
              {error}
            </div>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C174F2]"></div>
            </div>
          ) : (
            <>
              {/* Startup list */}
              {startups.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="mx-auto h-24 w-24 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m4 0v-5.5M9 13.5l3-3 3 3" />
                  </svg>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No startups found</h3>
                  <p className="text-gray-500 mb-6">
                    {searchTerm ? 'No startup matches your search.' : 'You don\'t have any startups yet.'}
                  </p>
                  {!searchTerm && (
                    <button
                      onClick={handleCreateStartup}
                      className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                    >
                      Create my first startup
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {startups.map((startup) => (
                    <div
                      key={startup.id}
                      onClick={() => handleStartupClick(startup.jeb_id)}
                      className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 cursor-pointer hover:border-[#C174F2]"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <h3 className="text-xl font-semibold text-gray-900">{startup.name}</h3>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-purple-700 ring-1 ring-purple-200">
                              {startup.sector}
                            </span>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                              {startup.maturity}
                            </span>
                          </div>

                          {startup.description && (
                            <p className="text-gray-600 mb-3 line-clamp-2">{startup.description}</p>
                          )}

                          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            {startup.legal_status && (
                              <span className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                {startup.legal_status}
                              </span>
                            )}

                            {startup.project_status && (
                              <span className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                {startup.project_status}
                              </span>
                            )}

                            {startup.founders && startup.founders.length > 0 && (
                              <span className="flex items-center gap-1">
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                                {startup.founders.length} founder{startup.founders.length > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="ml-4 flex-shrink-0">
                          <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Startup;