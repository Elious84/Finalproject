import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CardNav from '../components/CardNav';
import { useAuth } from '../hooks/useAuth';
import { getEvents, createEvent, updateEvent, deleteEvent } from '../services/eventsService';
import loadingSvg from '../assets/loading.svg';
import Footer from '../sections/Footer';

const AdminEvents = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [currentView, setCurrentView] = useState('list');
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [selectedImagePreviewUrl, setSelectedImagePreviewUrl] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [creatingEvent, setCreatingEvent] = useState(null);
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

      if (!id) {
        setCurrentView('list');
        // Load events with fresh data for admin
        await loadEvents(false);
      } else if (id === 'create') {
        handleCreateEvent();
        setLoading(false);
      } else if (id) {
        const toEdit = await (async () => {
          try {
            const list = await getEvents({});
            const found = list.find(e => e.id === Number(id) || e.jebId === Number(id));
            return found || null;
          } catch (e) {
            return null;
          }
        })();
        if (toEdit) {
          setEditingEvent(toEdit);
          setIsEditOpen(true);
        }
        setLoading(false);
      }
    };

    initializeData();
  }, [isAuthenticated, user, authLoading, id]);

  const loadEvents = async (useCache = false) => {
    setLoading(true);
    try {
      // For admin pages, skip cache to ensure fresh data
      const data = await getEvents({}, !useCache);
      setEvents(data);
      setFilteredEvents(data);
      setError('');
    } catch (err) {
      console.error('Error loading events:', err);
      setError('Error loading events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let filtered = events;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(e =>
        e.name.toLowerCase().includes(q) ||
        (e.description || '').toLowerCase().includes(q) ||
        (e.event_type || '').toLowerCase().includes(q)
      );
    }

    if (selectedType) {
      filtered = filtered.filter(e => e.event_type === selectedType);
    }

    if (selectedLocation) {
      filtered = filtered.filter(e => e.location === selectedLocation);
    }

    setFilteredEvents(filtered);
  }, [events, searchQuery, selectedType, selectedLocation]);

  const getUniqueValues = (key) => {
    return [...new Set(events.map(e => e[key]).filter(Boolean))];
  };

  const handleDeleteEvent = async (eventId) => {
    if (!eventId || eventId === 'undefined') {
      console.error('Invalid event ID:', eventId);
      alert('Cannot delete event: Invalid event ID');
      return;
    }
    
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(eventId);
      await loadEvents(false); // Reload with fresh data
    } catch (err) {
      console.error('Error deleting event:', err);
      alert('Error deleting event');
    }
  };

  const handleEditEvent = (eventId) => {
    const item = events.find(e => e.id === eventId) || null;
    setEditingEvent(item);
    setIsEditOpen(true);
  };

  const handleCreateEvent = () => {
    setCreatingEvent({
      name: '',
      event_type: '',
      location: '',
      event_date: '',
      description: '',
    });
    setCreateImageFile(null);
    setCreateImagePreviewUrl(null);
    setIsCreateOpen(true);
  };

  const handleCloseEdit = () => {
    setIsEditOpen(false);
    setEditingEvent(null);
    setSelectedImageFile(null);
    setSelectedImagePreviewUrl(null);
  };

  const handleCloseCreate = () => {
    setIsCreateOpen(false);
    setCreatingEvent(null);
    setCreateImageFile(null);
    setCreateImagePreviewUrl(null);
  };

  const handleFieldChange = (field, value) => {
    setEditingEvent(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateFieldChange = (field, value) => {
    setCreatingEvent(prev => ({ ...(prev || {}), [field]: value }));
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

  const submitEdit = async () => {
    if (!editingEvent) return;
    try {
      const payload = {
        name: editingEvent.name,
        description: editingEvent.description,
        event_date: editingEvent.event_date ? new Date(editingEvent.event_date).toISOString().slice(0,10) : '',
        location: editingEvent.location,
        event_type: editingEvent.event_type,
        target_audience: editingEvent.target_audience,
      };
      if (selectedImageFile) payload.image = selectedImageFile;
      await updateEvent(editingEvent.jebId || editingEvent.id, payload);
      await loadEvents(false); // Reload with fresh data
      handleCloseEdit();
    } catch (err) {
      console.error('Failed to update event', err);
      alert('Failed to update event');
    }
  };

  const submitCreate = async () => {
    if (!creatingEvent) return;
    try {
      const payload = {
        name: creatingEvent.name,
        description: creatingEvent.description,
        event_date: creatingEvent.event_date || '',
        location: creatingEvent.location,
        event_type: creatingEvent.event_type,
        target_audience: creatingEvent.target_audience,
      };
      if (createImageFile) payload.image = createImageFile;
      await createEvent(payload);
      await loadEvents(false); // Reload with fresh data
      handleCloseCreate();
    } catch (err) {
      console.error('Failed to create event', err);
      alert('Failed to create event');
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
              onClick={loadEvents}
              className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Edit and Create Modals
  const modals = (
    <>
      {isEditOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseEdit} />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl shadow-xl border border-gray-200 p-0">
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Edit Event</h2>
              <button onClick={handleCloseEdit} className="text-gray-500 hover:text-gray-800">✕</button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <input type="text" value={editingEvent?.name || ''} onChange={(e) => handleFieldChange('name', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                    <input type="text" value={editingEvent?.event_type || ''} onChange={(e) => handleFieldChange('event_type', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target audience</label>
                    <input type="text" value={editingEvent?.target_audience || ''} onChange={(e) => handleFieldChange('target_audience', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <input type="text" value={editingEvent?.location || ''} onChange={(e) => handleFieldChange('location', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                    <input type="date" value={editingEvent?.event_date ? (new Date(editingEvent.event_date).toISOString().slice(0,10)) : ''} onChange={(e) => handleFieldChange('event_date', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea value={editingEvent?.description || ''} onChange={(e) => handleFieldChange('description', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] min-h-[180px] max-h-[50vh] overflow-auto" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Event Image</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                    <div className="md:col-span-2">
                      <div className="aspect-video w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center overflow-hidden">
                        {selectedImagePreviewUrl ? (
                          <img src={selectedImagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                        ) : editingEvent?.fullImageUrl ? (
                          <img src={editingEvent.fullImageUrl} alt="Current" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-gray-400">No image selected</div>
                        )}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <input type="file" accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer focus:outline-none" />
                      {selectedImageFile && (<div className="text-xs text-gray-500 break-all">{selectedImageFile.name}</div>)}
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

      {isCreateOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={handleCloseCreate} />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl shadow-xl border border-gray-200 p-0">
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Create Event</h2>
              <button onClick={handleCloseCreate} className="text-gray-500 hover:text-gray-800">✕</button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                    <input type="text" value={creatingEvent?.name || ''} onChange={(e) => handleCreateFieldChange('name', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                    <input type="text" value={creatingEvent?.event_type || ''} onChange={(e) => handleCreateFieldChange('event_type', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Target audience</label>
                    <input type="text" value={creatingEvent?.target_audience || ''} onChange={(e) => handleCreateFieldChange('target_audience', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <input type="text" value={creatingEvent?.location || ''} onChange={(e) => handleCreateFieldChange('location', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                    <input type="date" value={creatingEvent?.event_date || ''} onChange={(e) => handleCreateFieldChange('event_date', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea value={creatingEvent?.description || ''} onChange={(e) => handleCreateFieldChange('description', e.target.value)} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] min-h-[180px] max-h-[50vh] overflow-auto" />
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
                      <input type="file" accept="image/*" onChange={handleCreateImageChange} className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer focus:outline-none" />
                      {createImageFile && (<div className="text-xs text-gray-500 break-all">{createImageFile.name}</div>)}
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
    </>
  );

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
        {modals}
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
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage <span className="text-[#C174F2]">Events</span></h1>
              <p className="text-lg text-gray-600">View and manage all events</p>
            </div>
            <button onClick={handleCreateEvent} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Event
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
              <input
                type="text"
                placeholder="Search name, type, description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#C174F2] focus:border-transparent"
              >
                <option value="">All Types</option>
                {getUniqueValues('event_type').map(t => (
                  <option key={t} value={t}>{t}</option>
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
          </div>
        </div>

        {/* Count */}
        <div className="mb-4">
          <p className="text-gray-600">Showing {filteredEvents.length} of {events.length} events</p>
        </div>

        {/* List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your search or filters.</p>
              <button onClick={handleCreateEvent} className="bg-[#C174F2] hover:bg-[#CB90F1] text-white font-semibold py-2 px-4 rounded-lg transition-colors">Create First Event</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEvents.map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{e.name}</div>
                        <div className="text-sm text-gray-500">{e.target_audience}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">{e.event_type}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{e.location}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{e.event_date ? new Date(e.event_date).toLocaleDateString() : '—'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-y-2 flex-col">
                          <button onClick={() => handleEditEvent(e.id)} className="text-[#C174F2] hover:text-[#A85FD9]">Edit</button>
                          <button 
                            onClick={() => {
                              console.log('Event data:', e);
                              console.log('Event jeb_id:', e.jeb_id);
                              console.log('Event id:', e.id);
                              handleDeleteEvent(e.jeb_id || e.id);
                            }} 
                            className="text-red-600 hover:text-red-900"
                            disabled={!e.jeb_id && !e.id}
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

export default AdminEvents;
