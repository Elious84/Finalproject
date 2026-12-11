// Example React component showing how to use the updated eventsService
import React, { useState, useEffect } from 'react';
import { getEvents } from '../services/eventsService';

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const eventsData = await getEvents();
        setEvents(eventsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleImageError = (e) => {
    // Hide broken images or show a placeholder
    e.target.style.display = 'none';
    // Or set a placeholder image:
    // e.target.src = '/path/to/placeholder-image.png';
  };

  if (loading) return <div>Chargement des événements...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="events-container">
      <h1>Événements</h1>
      <div className="events-grid">
        {events.map(event => (
          <div key={event.id} className="event-card">
            {/* Method 1: Using the pre-constructed full_image_url */}
            {event.has_image && event.full_image_url && (
              <div className="event-image-container">
                <img
                  src={event.full_image_url}
                  alt={event.name}
                  className="event-image"
                  onError={handleImageError}
                />
              </div>
            )}

            {/* Method 2: Using the getEventImageUrl helper function
            {event.has_image && event.image_path && (
              <div className="event-image-container">
                <img
                  src={getEventImageUrl(event.image_path)}
                  alt={event.name}
                  className="event-image"
                  onError={handleImageError}
                />
              </div>
            )}
            */}

            <div className="event-content">
              <h3 className="event-title">{event.name}</h3>
              <p className="event-description">{event.description}</p>

              <div className="event-details">
                {event.location && (
                  <p className="event-location">📍 {event.location}</p>
                )}
                {event.dates && (
                  <p className="event-date">📅 {event.dates}</p>
                )}
                {event.event_type && (
                  <span className="event-type-badge">{event.event_type}</span>
                )}
                {event.target_audience && (
                  <span className="event-audience-badge">{event.target_audience}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <p>Aucun événement trouvé.</p>
      )}
    </div>
  );
};

export default EventsPage;
