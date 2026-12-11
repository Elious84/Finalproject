import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CardNav from '../components/CardNav';
import { useAuth } from '../hooks/useAuth';
import { getNews, createNews, updateNews, deleteNews } from '../services/newsService';
import { getStartups  } from '../services/startupService';
import loadingSvg from '../assets/loading.svg';
import Footer from '../sections/Footer';

const AdminNews = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [news, setNews] = useState([]);
  const [startups, setStartups] = useState([]);
  const [filteredNews, setFilteredNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedStartup, setSelectedStartup] = useState('');
  const [currentView, setCurrentView] = useState('list');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [selectedImagePreviewUrl, setSelectedImagePreviewUrl] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creatingNews, setCreatingNews] = useState(null);
  const [createImageFile, setCreateImageFile] = useState(null);
  const [createImagePreviewUrl, setCreateImagePreviewUrl] = useState(null);

  useEffect(() => {
    if (isEditOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [isEditOpen]);

  useEffect(() => {
    if (isCreateOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [isCreateOpen]);

  useEffect(() => {
    const initializeData = async () => {
      if (authLoading) return;

      if (!isAuthenticated || user?.role !== 'admin') {
        setError('Access denied. Admin privileges required.');
        setLoading(false);
        return;
      }

      // Load startups at the beginning
      await loadStartups();

      if (id === 'create') {
        setCurrentView('create');
        setLoading(false);
      } else if (id) {
        setCurrentView('edit');
        setLoading(false);
      } else {
        setCurrentView('list');
        // Load news with fresh data for admin
        await loadNews(false);
      }
    };

    initializeData();
  }, [isAuthenticated, user, authLoading, id]);

  const loadNews = async (useCache = false) => {
    setLoading(true);
    try {
      // For admin pages, skip cache to ensure fresh data
      const data = await getNews({ skipCache: !useCache });
      setNews(data);
      setFilteredNews(data);
      setError('');
    } catch (err) {
      console.error('Error loading news:', err);
      setError('Error loading news');
    } finally {
      setLoading(false);
    }
  };

  const loadStartups = async (useCache = false) => {
    try {
      // For admin pages, skip cache to ensure fresh data
      const data = await getStartups({}, !useCache);
      console.log('Startups loaded:', data);
      setStartups(data);
    } catch (err) {
      console.error('Error loading startups:', err);
      setError('Error loading startups');
    }
  };

  useEffect(() => {
    let filtered = news;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(q) ||
        (n.content || '').toLowerCase().includes(q) ||
        (n.author || '').toLowerCase().includes(q)
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(n => n.category === selectedCategory);
    }

    if (selectedLocation) {
      filtered = filtered.filter(n => n.location === selectedLocation);
    }

    if (selectedStartup) {
      filtered = filtered.filter(n => n.startupId && n.startupId.toString() === selectedStartup);
    }

    setFilteredNews(filtered);
  }, [news, searchQuery, selectedCategory, selectedLocation, selectedStartup]);

  const getUniqueValues = (key) => {
    return [...new Set(news.map(n => n[key]).filter(Boolean))];
  };

  const handleDeleteNews = async (newsId) => {
    if (!newsId) {
      alert('Cannot delete news: Invalid news ID');
      return;
    }
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    try {
      await deleteNews(newsId);
      await loadNews(false); // Reload with fresh data
    } catch (err) {
      console.error('Error deleting news:', err);
      alert('Error deleting news');
    }
  };

  const handleEditNews = (newsId) => {
    const item = news.find(n => n.id === newsId) || null;
    setEditingNews(item);
    setIsEditOpen(true);
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setEditingNews(null);
    setSelectedImageFile(null);
    setSelectedImagePreviewUrl(null);
  };

  const handleFieldChange = (field, value) => {
    setEditingNews(prev => ({ ...prev, [field]: value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    setSelectedImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setSelectedImagePreviewUrl(url);
    } else {
      setSelectedImagePreviewUrl(null);
    }
  };

  const submitEdit = async () => {
    if (!editingNews) return;
    try {
      const payload = {
        title: editingNews.title,
        content: editingNews.content,
        news_date: editingNews.newsDate ? new Date(editingNews.newsDate).toISOString().slice(0,10) : '',
        location: editingNews.location,
        category: editingNews.category,
      };

      // Add startup_id if a startup is selected
      if (editingNews.startupId) {
        payload.startup_id = editingNews.startupId;
      }

      if (selectedImageFile) {
        payload.image = selectedImageFile;
      }

      await updateNews(editingNews.jebId || editingNews.id, payload);
      await loadNews(false); // Reload with fresh data
      handleCloseEdit();
    } catch (err) {
      console.error('Failed to update news', err);
      alert('Failed to update news');
    }
  };

  const handleCreateNews = () => {
    setCreatingNews({
      title: '',
      category: '',
      location: '',
      newsDate: '',
      content: '',
      fullImageUrl: '',
      startupId: ''
    });
    setCreateImageFile(null);
    setCreateImagePreviewUrl(null);
    setIsCreateOpen(true);
  };

  const submitCreate = async () => {
    if (!creatingNews) return;
    try {
      const payload = {
        title: creatingNews.title,
        content: creatingNews.content,
        news_date: creatingNews.newsDate || '',
        location: creatingNews.location,
        category: creatingNews.category,
      };

      // Add startup_id if a startup is selected
      if (creatingNews.startupId) {
        payload.startup_id = creatingNews.startupId;
      }

      if (createImageFile) {
        payload.image = createImageFile;
      }

      const res = await createNews(payload);
      await loadNews(false); // Reload with fresh data
      handleCloseCreate();
    } catch (err) {
      console.error('Failed to create news', err);
      alert('Failed to create news');
    }
  };

  const handleCloseCreate = () => {
    setIsCreateOpen(false);
    setCreatingNews(null);
    setCreateImageFile(null);
    setCreateImagePreviewUrl(null);
  };

  const handleCreateFieldChange = (field, value) => {
    setCreatingNews(prev => ({ ...(prev || {}), [field]: value }));
  };

  const handleCreateImageChange = (e) => {
    const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
    setCreateImageFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setCreateImagePreviewUrl(url);
    } else {
      setCreateImagePreviewUrl(null);
    }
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
              onClick={loadNews}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retry
            </button>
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

        {/* Edit Modal */}
        {isEditOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={handleCloseEdit} />
            <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl shadow-xl border border-gray-200 p-0">
              <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Edit News</h2>
                <button onClick={handleCloseEdit} className="text-gray-500 hover:text-gray-800">✕</button>
              </div>
              <div className="p-6 max-h-[80vh] overflow-y-auto">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                      <input
                        type="text"
                        value={editingNews?.title || ''}
                        onChange={(e) => handleFieldChange('title', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <input
                        type="text"
                        value={editingNews?.category || ''}
                        onChange={(e) => handleFieldChange('category', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        value={editingNews?.location || ''}
                        onChange={(e) => handleFieldChange('location', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                      <input
                        type="text"
                        value={editingNews?.newsDate || ''}
                        onChange={(e) => handleFieldChange('newsDate', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Startup</label>
                    <select
                      value={editingNews?.startupId || ''}
                      onChange={(e) => handleFieldChange('startupId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
                    >
                      <option value="">No startup selected</option>
                      {startups.map(startup => (
                        <option key={startup.jebId || startup.jeb_id || startup.id} value={(startup.jebId || startup.jeb_id || startup.id)}>
                          {startup.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={editingNews?.content || ''}
                      onChange={(e) => handleFieldChange('content', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] min-h-[220px] md:min-h-[300px] max-h-[50vh] overflow-auto"
                      placeholder="Write a detailed description..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Event Image</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                      <div className="md:col-span-2">
                        <div className="aspect-video w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                          {selectedImagePreviewUrl ? (
                            <img src={selectedImagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : editingNews?.fullImageUrl ? (
                            <img src={editingNews.fullImageUrl} alt="Current" className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-gray-400">No image selected</div>
                          )}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer focus:outline-none"
                        />
                        {selectedImageFile && (
                          <div className="text-xs text-gray-500 break-all">{selectedImageFile.name}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button onClick={handleCloseEdit} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button onClick={submitEdit} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors">Save changes</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Modal */}
        {isCreateOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={handleCloseCreate} />
            <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl shadow-xl border border-gray-200 p-0">
              <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Create News</h2>
                <button onClick={handleCloseCreate} className="text-gray-500 hover:text-gray-800">✕</button>
              </div>
              <div className="p-6 max-h-[80vh] overflow-y-auto">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                      <input
                        type="text"
                        value={creatingNews?.title || ''}
                        onChange={(e) => handleCreateFieldChange('title', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <input
                        type="text"
                        value={creatingNews?.category || ''}
                        onChange={(e) => handleCreateFieldChange('category', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                      <input
                        type="text"
                        value={creatingNews?.location || ''}
                        onChange={(e) => handleCreateFieldChange('location', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                      <input
                        type="date"
                        value={creatingNews?.newsDate || ''}
                        onChange={(e) => handleCreateFieldChange('newsDate', e.target.value)}
                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      value={creatingNews?.content || ''}
                      onChange={(e) => handleCreateFieldChange('content', e.target.value)}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] min-h-[220px] md:min-h-[300px] max-h-[50vh] overflow-auto"
                      placeholder="Write a detailed description..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Startup</label>
                    <select
                      value={creatingNews?.startupId || ''}
                      onChange={(e) => handleCreateFieldChange('startupId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
                    >
                      <option value="">Select a startup (optional)</option>
                      {startups.map(startup => (
                        <option key={startup.jeb_id || startup.id} value={startup.jeb_id || startup.id}>
                          {startup.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Event Image</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                      <div className="md:col-span-2">
                        <div className="aspect-video w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                          {createImagePreviewUrl ? (
                            <img src={createImagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-gray-400">No image selected</div>
                          )}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCreateImageChange}
                          className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer focus:outline-none"
                        />
                        {createImageFile && (
                          <div className="text-xs text-gray-500 break-all">{createImageFile.name}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                    <button onClick={handleCloseCreate} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button onClick={submitCreate} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors">Create</button>
                  </div>
                </div>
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
                Manage <span className="text-[#C174F2]">News</span>
              </h1>
              <p className="text-lg text-gray-600">View and manage all news articles</p>
            </div>
            <button
              onClick={handleCreateNews}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add News
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search title, content, author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Categories</option>
                {getUniqueValues('category').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Locations</option>
                {getUniqueValues('location').map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Startup</label>
              <select
                value={selectedStartup}
                onChange={(e) => setSelectedStartup(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Startups</option>
                {startups.map(startup => (
                  <option key={startup.jebId || startup.jeb_id || startup.id} value={(startup.jebId || startup.jeb_id || startup.id)}>
                    {startup.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-600">Showing {filteredNews.length} of {news.length} news</p>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {filteredNews.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No news found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filters.</p>
              <button onClick={handleCreateNews} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors">Create First News</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredNews.map((n) => (
                    <tr key={n.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{n.title}</div>
                        <div className="text-sm text-gray-500">
                          {
                            (() => {
                              const startup = startups.find(s => (s.jebId || s.jeb_id || s.id) === n.startupId);
                              return startup ? startup.name : '—';
                            })()
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">{n.category}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{n.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{n.newsDate ? new Date(n.newsDate).toLocaleDateString() : '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-y-2 flex-col">
                          <button onClick={() => handleEditNews(n.id)} className="text-[#C174F2] hover:text-[#A85FD9]">Edit</button>
                          <button
                            onClick={() => handleDeleteNews(n.jebId)}
                            disabled={!n.jebId}
                            className={`${!n.jebId ? 'text-gray-400 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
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

export default AdminNews;
