// Example React component showing how to use the updated newsService
import React, { useState, useEffect } from 'react';
import { getNews, getNewsImageUrl } from '../services/newsService';

const NewsPage = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const newsData = await getNews();
        setNews(newsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  const handleImageError = (e) => {
    // Hide broken images or show a placeholder
    e.target.style.display = 'none';
    // Or set a placeholder image:
    // e.target.src = '/path/to/placeholder-image.png';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Funding': 'bg-green-500',
      'Award': 'bg-blue-500',
      'Launch': 'bg-purple-500',
      'Partnership': 'bg-orange-500',
      'General': 'bg-gray-500'
    };
    return colors[category] || colors['General'];
  };

  if (loading) return <div>Chargement des actualités...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="news-container">
      <h1>Actualités</h1>
      <div className="news-grid">
        {news.map(newsItem => (
          <article key={newsItem.id} className="news-card">
            {/* Method 1: Using the pre-constructed fullImageUrl */}
            {newsItem.hasImage && newsItem.fullImageUrl && (
              <div className="news-image-container">
                <img
                  src={newsItem.fullImageUrl}
                  alt={newsItem.title}
                  className="news-image"
                  onError={handleImageError}
                />
              </div>
            )}

            {/* Method 2: Using the getNewsImageUrl helper function
            {newsItem.hasImage && newsItem.imagePath && (
              <div className="news-image-container">
                <img
                  src={getNewsImageUrl(newsItem.imagePath)}
                  alt={newsItem.title}
                  className="news-image"
                  onError={handleImageError}
                />
              </div>
            )}
            */}

            <div className="news-content">
              <div className="news-meta">
                <span className={`category-badge ${getCategoryColor(newsItem.category)}`}>
                  {newsItem.category}
                </span>
                <time className="news-date">{formatDate(newsItem.newsDate)}</time>
              </div>

              <h2 className="news-title">{newsItem.title}</h2>

              {newsItem.summary && (
                <p className="news-summary">{newsItem.summary}</p>
              )}

              <div className="news-details">
                {newsItem.location && (
                  <p className="news-location">📍 {newsItem.location}</p>
                )}
                {newsItem.author && newsItem.author !== 'Unknown' && (
                  <p className="news-author">✍️ {newsItem.author}</p>
                )}
              </div>

              <button className="read-more-btn">
                Lire la suite
              </button>
            </div>
          </article>
        ))}
      </div>

      {news.length === 0 && (
        <p>Aucune actualité trouvée.</p>
      )}
    </div>
  );
};

export default NewsPage;
