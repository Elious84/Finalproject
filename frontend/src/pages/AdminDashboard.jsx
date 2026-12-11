import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CardNav from '../components/CardNav';
import { useAuth } from '../hooks/useAuth';
import { getStartups } from '../services/startupService';
import { getNews } from '../services/newsService';
import { getEvents } from '../services/eventsService';
import { getUsers } from '../services/userService';
import loadingSvg from '../assets/loading.svg';
import Footer from '../sections/Footer';
import CacheDebugPanel from '../components/CacheDebugPanel';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalStartups: 0,
    totalNews: 0,
    totalEvents: 0,
    totalUsers: 0,
    recentStartups: [],
    recentNews: [],
    recentEvents: []
  });
  const [users, setUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const initializeData = async () => {
      if (authLoading) return;

      // Check if user is admin
      if (!isAuthenticated || user?.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      await loadDashboardData(true); // Use cache for initial fast load
    };

    initializeData();
  }, [isAuthenticated, user, authLoading]);

  const loadDashboardData = async (useCache = true) => {
    setLoading(true);
    try {
      // For dashboard, we can use cache initially for faster loading
      // but allow refresh with fresh data
      const [startupsData, newsData, eventsData, usersData] = await Promise.all([
        getStartups({}, !useCache),
        getNews({ skipCache: !useCache }),
        getEvents({}, !useCache),
        getUsers({}, !useCache)
      ]);

      // Calculate statistics
      const recentStartups = startupsData.slice(0, 5);
      const recentNews = newsData.slice(0, 5);
      const recentEvents = eventsData.slice(0, 5);

      setStats({
        totalStartups: startupsData.length,
        totalNews: newsData.length,
        totalEvents: eventsData.length,
        totalUsers: usersData.length,
        recentStartups,
        recentNews,
        recentEvents
      });

      setError('');
    } catch (err) {
      setError('Error loading dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const StatCard = ({ title, value, icon, color, onClick }) => (
    <div
      className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all cursor-pointer ${onClick ? 'hover:border-purple-300' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const RecentItem = ({ item, type, onClick }) => (
    <div
      className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors overflow-hidden"
      onClick={onClick}
    >
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-gray-900 truncate">
          {type === 'startup' ? item.name : type === 'news' ? item.title : item.name}
        </h4>
        <p className="text-sm text-gray-500 truncate">
          {type === 'startup' ? item.sector : type === 'news' ? item.category : item.event_type}
        </p>
      </div>
      <div className="text-sm text-gray-400 flex-shrink-0 pl-4">
        {formatDate(type === 'startup' ? item.createdAt : type === 'news' ? item.newsDate : item.event_date)}
      </div>
    </div>
  );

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
              onClick={() => loadDashboardData(false)}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retry with Fresh Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10 pt-[3.5rem]">
      <CardNav
        baseColor="#fff"
        menuColor="#333"
        buttonBgColor="#C174F2"
        buttonTextColor="#fff"
        fixed={true}
      />

      <div className="max-w-7xl mx-auto px-4 pt-28 md:pt-32 pb-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                Admin <span className="text-[#C174F2]">Dashboard</span>
              </h1>
              <p className="text-lg text-gray-600">
                Welcome back, {user?.name}. Here's what's happening with your platform.
              </p>
            </div>
            <button
              onClick={() => loadDashboardData(false)}
              className="flex items-center bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              disabled={loading}
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Startups"
            value={stats.totalStartups}
            icon={<svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0 2 2 0 01-4 0zm8 0a2 2 0 114 0 2 2 0 01-4 0z" clipRule="evenodd" /></svg>}
            color="bg-blue-500"
            onClick={() => navigate('/admin/startups')}
          />
          <StatCard
            title="News Articles"
            value={stats.totalNews}
            icon={<svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0 2 2 0 01-4 0zm8 0a2 2 0 114 0 2 2 0 01-4 0z" clipRule="evenodd" /></svg>}
            color="bg-green-500"
            onClick={() => navigate('/admin/news')}
          />
          <StatCard
            title="Events"
            value={stats.totalEvents}
            icon={<svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>}
            color="bg-purple-500"
            onClick={() => navigate('/admin/events')}
          />
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            icon={<svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>}
            color="bg-orange-500"
            onClick={() => navigate('/admin/users')}
          />
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Startups */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Startups</h3>
              <button
                onClick={() => navigate('/admin/startups')}
                className="text-[#C174F2] hover:text-[#A85FD9] text-sm font-medium"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {stats.recentStartups.length > 0 ? (
                stats.recentStartups.map((startup) => (
                  <RecentItem
                    key={startup.id}
                    item={startup}
                    type="startup"
                    onClick={() => navigate(`/admin/startups/${startup.id}`)}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent startups</p>
              )}
            </div>
          </div>

          {/* Recent News */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent News</h3>
              <button
                onClick={() => navigate('/admin/news')}
                className="text-[#C174F2] hover:text-[#A85FD9] text-sm font-medium"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {stats.recentNews.length > 0 ? (
                stats.recentNews.map((news) => (
                  <RecentItem
                    key={news.id}
                    item={news}
                    type="news"
                    onClick={() => navigate(`/admin/news/${news.id}`)}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent news</p>
              )}
            </div>
          </div>

          {/* Recent Events */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Events</h3>
              <button
                onClick={() => navigate('/admin/events')}
                className="text-[#C174F2] hover:text-[#A85FD9] text-sm font-medium"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {stats.recentEvents.length > 0 ? (
                stats.recentEvents.map((event) => (
                  <RecentItem
                    key={event.id}
                    item={event}
                    type="event"
                    onClick={() => navigate(`/admin/events/${event.id}`)}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm">No recent events</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/admin/startups/create')}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#C174F2] hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm font-medium text-gray-600">Add Startup</span>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/news/create')}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#C174F2] hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm font-medium text-gray-600">Add News</span>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/events/create')}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#C174F2] hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm font-medium text-gray-600">Add Event</span>
              </div>
            </button>
            <button
              onClick={() => navigate('/admin/users')}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#C174F2] hover:bg-purple-50 transition-colors"
            >
              <div className="text-center">
                <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="text-sm font-medium text-gray-600">Manage Users</span>
              </div>
            </button>
          </div>
        </div>
      </div>
      <CacheDebugPanel />
      <Footer />
    </div>
  );
};

export default AdminDashboard;
