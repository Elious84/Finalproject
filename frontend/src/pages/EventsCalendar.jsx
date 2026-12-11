import React, { useState, useEffect, useMemo } from 'react'
import { Calendar, momentLocalizer } from 'react-big-calendar'
import moment from 'moment'
import 'moment/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import CardNav from '../components/CardNav'
import Footer from '../sections/Footer'
import { getEvents } from '../services/eventsService';
import loadingSvg from '../assets/loading.svg';

moment.locale('en')
const localizer = momentLocalizer(moment)

const EventsCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [currentView, setCurrentView] = useState('month')

  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    eventTypes: [],
    targetAudiences: [],
    showFilters: false
  });

  useEffect(() => {
    const loadAllEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getEvents({});
        setEvents(data);
      } catch (err) {
        setError(err.message);
        console.error('Error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAllEvents();
  }, []);

  // Get unique filter options from events
  const filterOptions = useMemo(() => {
    if (!events || !Array.isArray(events)) {
      return { eventTypes: [], targetAudiences: [] };
    }

    const eventTypes = [...new Set(events.map(event => event.event_type).filter(Boolean))];
    const targetAudiences = [...new Set(events.map(event => event.target_audience).filter(Boolean))];

    return { eventTypes, targetAudiences };
  }, [events]);

  // Filter events based on selected filters
  const filteredEvents = useMemo(() => {
    if (!events || !Array.isArray(events)) {
      return [];
    }

    return events.filter(event => {
      // Filter by event type
      if (filters.eventTypes.length > 0 && !filters.eventTypes.includes(event.event_type)) {
        return false;
      }

      // Filter by target audience
      if (filters.targetAudiences.length > 0 && !filters.targetAudiences.includes(event.target_audience)) {
        return false;
      }

      return true;
    });
  }, [events, filters]);

  const myEventsList = filteredEvents.map((event) => {
    const eventDate = new Date(event.event_date);

    return {
      id: event.id,
      title: event.name,
      start: eventDate,
      end: eventDate,
      allDay: true,
      resource: event,
      style: {
        backgroundColor: '#C174F2',
        borderColor: '#C174F2',
        color: 'white'
      }
    };
  });

  const handleNavigate = (newDate) => {
    setCurrentDate(newDate)
  }

  const handleViewChange = (newView) => {
    setCurrentView(newView)
  }

  const handleSelectEvent = (event) => {
    // console.log('Selected event:', event.resource);
    // console.log('Has image:', event.resource.hasImage);
    // console.log('Full image URL:', event.resource.fullImageUrl);
    setSelectedEvent(event.resource);
    setIsModalOpen(true);
  }

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEvent(null);
  }

  // Filter handlers
  const toggleFilter = (filterType, value) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      const currentValues = newFilters[filterType];
      
      if (currentValues.includes(value)) {
        newFilters[filterType] = currentValues.filter(item => item !== value);
      } else {
        newFilters[filterType] = [...currentValues, value];
      }
      
      return newFilters;
    });
  }

  const clearAllFilters = () => {
    setFilters({
      eventTypes: [],
      targetAudiences: [],
      showFilters: filters.showFilters
    });
  }

  const toggleFiltersPanel = () => {
    setFilters(prev => ({
      ...prev,
      showFilters: !prev.showFilters
    }));
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10">
        <CardNav
          baseColor="#fff"
          menuColor="#333"
          buttonBgColor="#C174F2"
          buttonTextColor="#fff"
          fixed={true}
        />
        <div className="flex items-center justify-center min-h-[60vh] pt-24">
          <img src={loadingSvg} alt="Loading" className="h-12 w-12" />
        </div>
      </div>
    );
  }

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
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center pt-[2rem]">Events Calendar</h1>
        
        {/* Filter Controls */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={toggleFiltersPanel}
              className="flex items-center gap-2 px-4 py-2 bg-[#C174F2] text-white rounded-lg hover:bg-[#A855F7] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 2v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              Filters ({filteredEvents.length} events)
            </button>
            
            {(filters.eventTypes.length > 0 || filters.targetAudiences.length > 0) && (
              <button
                onClick={clearAllFilters}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Filters Panel */}
          {filters.showFilters && (
            <div className="bg-white rounded-lg shadow-lg p-4 border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Event Type Filter */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Event Type</h3>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {filterOptions.eventTypes.map(eventType => (
                      <label key={eventType} className="flex items-center cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={filters.eventTypes.includes(eventType)}
                          onChange={() => toggleFilter('eventTypes', eventType)}
                          className="mr-2 h-4 w-4 text-[#C174F2] border-gray-300 rounded focus:ring-[#C174F2]"
                        />
                        <span className="text-sm text-gray-700">{eventType}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Target Audience Filter */}
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Target Audience</h3>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {filterOptions.targetAudiences.map(audience => (
                      <label key={audience} className="flex items-center cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={filters.targetAudiences.includes(audience)}
                          onChange={() => toggleFilter('targetAudiences', audience)}
                          className="mr-2 h-4 w-4 text-[#C174F2] border-gray-300 rounded focus:ring-[#C174F2]"
                        />
                        <span className="text-sm text-gray-700">{audience}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
         <div className="bg-white rounded-lg shadow-lg p-6">
          <Calendar
            localizer={localizer}
            events={myEventsList}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 600 }}
            culture="en"
            date={currentDate}
            view={currentView}
            onNavigate={handleNavigate}
            onView={handleViewChange}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={(event) => ({
              style: event.style
            })}
            messages={{
              next: "Next ",
              previous: "Previous",
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
              agenda: "Agenda",
              date: "Date",
              time: "Hour",
              event: "Evenements",
              allDay: "All day",
              noEventsInRange: "No events in range",
              showMore: total => `+ ${total} of more`
            }}
          />
        </div>
      </div>

      {/* Modal for event details - Right sidebar */}
      {isModalOpen && selectedEvent && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40"
            onClick={closeModal}
          ></div>

          {/* Right sidebar */}
          <div className="fixed top-0 right-0 h-full w-96 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out">
            <div className="h-full flex flex-col">
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800">Details of evenement</h2>
                <button
                  onClick={closeModal}
                  className="cursor-pointer text-gray-500 hover:text-gray-700 text-2xl font-bold"
                >
                  x
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 p-6 overflow-y-auto">
                <div className="space-y-4">
                  {/* Event Image */}
                  {selectedEvent.hasImage && selectedEvent.fullImageUrl && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Image :</label>
                      <div className="rounded-lg overflow-hidden shadow-md cursor-pointer ">
                        <img
                          src={selectedEvent.fullImageUrl}
                          alt={selectedEvent.name}
                          className="w-full h-full object-cover transition-transform duration-300 ease-in-out hover:scale-110"
                          onError={(e) => {
                            console.error('Image failed to load:', selectedEvent.fullImageUrl);
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name :</label>
                    <p className="text-gray-900 text-lg">{selectedEvent.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date :</label>
                    <p className="text-gray-900">{new Date(selectedEvent.event_date).toLocaleDateString('fr-FR')}</p>
                  </div>

                  {selectedEvent.description && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description :</label>
                      <p className="text-gray-900">{selectedEvent.description}</p>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Type :</label>
                    <p className="text-gray-900">{selectedEvent.event_type}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience :</label>
                    <p className="text-gray-900">{selectedEvent.target_audience}</p>
                  </div>

                  {selectedEvent.location && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location :</label>
                      <p className="text-gray-900">{selectedEvent.location}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-gray-200">
                <button
                  onClick={closeModal}
                  className="w-full px-4 py-2 bg-[#C174F2] text-white rounded-md hover:bg-[#A855F7] transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <Footer />
    </div>
  )
}

export default EventsCalendar