import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CardNav from '../components/CardNav';
import Footer from '../sections/Footer';
import { getNewsItem } from '../services/newsService';
import { getStartupById } from '../services/startupService';
import loadingSvg from '../assets/loading.svg';

const NewsArticle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [newsItem, setNewsItem] = useState(null);
  const [startup, setStartup] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [startupLoadFailed, setStartupLoadFailed] = useState(false);

  useEffect(() => {
    const loadNewsItem = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setImageError(false); // Reset image error state
        setStartupLoadFailed(false); // Reset startup load state

        const data = await getNewsItem(id);
        console.log('News item loaded:', data); // Debug log
        console.log('Has image:', data.hasImage, 'Image URL:', data.fullImageUrl); // Debug log
        setNewsItem(data);

        // If the news item has a startup_id, fetch startup details
        if (data.startupId) {
          console.log('Fetching startup details for ID:', data.startupId);
          try {
            const startupData = await getStartupById(data.startupId);
            console.log('Startup data loaded:', startupData);
            setStartup(startupData);
          } catch (startupErr) {
            console.warn('Failed to load startup data for ID:', data.startupId, startupErr);
            // Don't fail the entire page if startup data can't be loaded
            setStartup(null);
            setStartupLoadFailed(true);
          }
        }
      } catch (err) {
        setError(err.message);
        console.error('Error loading news item:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      loadNewsItem();
    }
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  if (isLoading) {
    return (
      <div className='bg-gradient-to-br from-white via-slate-50 to-[#C174F2]/10 min-h-screen'>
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
        <div className="max-w-6xl mx-auto px-4 py-10 pt-24">
          <div className='flex items-center justify-center min-h-[60vh]'>
            <img src={loadingSvg} alt="Loading" className='h-12 w-12' />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='bg-gradient-to-br from-white via-slate-50 to-[#C174F2]/10 min-h-screen'>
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
        <div className="max-w-6xl mx-auto px-4 py-10 pt-24">
          <div className="text-center py-20">
            <p className='text-red-600 text-lg mb-4'>{`Error: ${error}`}</p>
            <button
              onClick={() => navigate('/news-catalog')}
              className="text-[#C174F2] hover:underline"
            >
              Back to News Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!newsItem) {
    return (
      <div className='bg-gradient-to-br from-white via-slate-50 to-[#C174F2]/10 min-h-screen'>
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
        <div className="max-w-6xl mx-auto px-4 py-10 pt-24">
          <div className="text-center py-20">
            <p className='text-gray-600 text-lg mb-4'>News article not found</p>
            <button
              onClick={() => navigate('/news-catalog')}
              className="text-[#C174F2] hover:underline"
            >
              Back to News Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10 min-h-screen'>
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
      <div className="max-w-4xl mx-auto px-4 py-10 pt-24">

        {/* Back button */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/news-catalog')}
            className="flex items-center text-[#C174F2] hover:underline"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to News Catalog
          </button>
        </div>

        <article className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {/* News Image */}
          {newsItem.hasImage && newsItem.fullImageUrl && !imageError ? (
            <div className="w-full h-64 md:h-80 lg:h-96 overflow-hidden bg-gray-100">
              <img
                src={newsItem.fullImageUrl}
                alt={newsItem.title}
                className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
                onError={(e) => {
                  console.log('Image failed to load:', newsItem.fullImageUrl);
                  setImageError(true);
                }}
                onLoad={() => {
                  console.log('Image loaded successfully:', newsItem.fullImageUrl);
                }}
              />
            </div>
          ) : newsItem.hasImage && imageError ? (
            <div className="w-full h-64 md:h-80 lg:h-96 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
              <div className="text-center text-purple-600">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p className="text-sm font-medium">Image unavailable</p>
              </div>
            </div>
          ) : null}

          {/* Article header */}
          <div className="p-8 pb-6">
            <div className="flex flex-wrap gap-2 mb-4">
              {newsItem.category && (
                <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-700 ring-1 ring-purple-200">
                  {newsItem.category}
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              {newsItem.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 border-b border-gray-200 pb-6">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2v1a1 1 0 102 0V3h3v1a1 1 0 102 0V3a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm8 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                </svg>
                <span>
                  Published by{' '}
                  {startup ? (
                    <button
                      onClick={() => navigate(`/projects/${startup.jebId}`)}
                      className="text-[#C174F2] hover:underline font-medium cursor-pointer"
                    >
                      {startup.name}
                    </button>
                  ) : newsItem.startupId && !startupLoadFailed ? (
                    <span className="text-gray-500">Loading startup...</span>
                  ) : newsItem.startupId && startupLoadFailed ? (
                    <span className="text-gray-500">Startup (ID: {newsItem.startupId})</span>
                  ) : (
                    <span>{newsItem.author}</span>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                </svg>
                <time dateTime={newsItem.newsDate}>
                  {formatDate(newsItem.newsDate)}
                </time>
              </div>

              {newsItem.location && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span>{newsItem.location}</span>
                </div>
              )}

              {startup && startup.sector && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>{startup.sector}</span>
                </div>
              )}
            </div>
          </div>

          {/* Article content */}
          <div className="px-8 pb-8">
            {newsItem.summary && (
              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Summary</h2>
                <p className="text-gray-700 leading-relaxed">{newsItem.summary}</p>
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-800 prose-p:leading-relaxed prose-strong:text-gray-900 prose-a:text-[#C174F2] prose-a:no-underline hover:prose-a:underline">
              {newsItem.content && newsItem.content !== "Content not available" ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-2xl font-bold mb-4 text-gray-900" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-xl font-semibold mb-3 text-gray-900" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-lg font-medium mb-2 text-gray-900" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 text-gray-800 leading-relaxed" {...props} />,
                    ul: ({node, ...props}) => <ul className="mb-4 list-disc list-inside space-y-1 text-gray-800" {...props} />,
                    ol: ({node, ...props}) => <ol className="mb-4 list-decimal list-inside space-y-1 text-gray-800" {...props} />,
                    li: ({node, ...props}) => <li className="text-gray-800" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-semibold text-gray-900" {...props} />,
                    em: ({node, ...props}) => <em className="italic text-gray-800" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-[#C174F2] pl-4 my-4 italic text-gray-700" {...props} />,
                    code: ({node, inline, ...props}) =>
                      inline ?
                        <code className="bg-gray-100 text-gray-900 px-1 py-0.5 rounded text-sm" {...props} /> :
                        <code className="block bg-gray-100 text-gray-900 p-4 rounded-lg overflow-x-auto text-sm" {...props} />,
                    a: ({node, ...props}) => <a className="text-[#C174F2] hover:underline" {...props} target="_blank" rel="noopener noreferrer" />
                  }}
                >
                  {newsItem.content}
                </ReactMarkdown>
              ) : (
                <div className="text-gray-600 italic text-center py-8">
                  <p>Content is being loaded...</p>
                  <p className="text-sm mt-2">If this persists, the content may not be available for this article.</p>
                </div>
              )}
            </div>

            {/* Startup Information Section */}
            {startup && (
              <div className="mt-8 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-[#C174F2]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-8-1.43V8a2 2 0 012-2h2zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                  About the Project
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xl font-bold text-gray-900">
                      <button
                        onClick={() => navigate(`/projects/${startup.jebId}`)}
                        className="text-[#C174F2] hover:text-[#A85FD9] transition-colors cursor-pointer hover:underline"
                      >
                        {startup.name}
                      </button>
                    </h4>
                    <button
                      onClick={() => navigate(`/projects/${startup.jebId}`)}
                      className="text-sm bg-[#C174F2] hover:bg-[#A85FD9] text-white px-3 py-1 rounded-full transition-colors"
                    >
                      View Project
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {startup.sector && (
                      <div className="flex items-center">
                        <span className="font-medium text-gray-700 w-20">Sector:</span>
                        <span className="text-gray-600">{startup.sector}</span>
                      </div>
                    )}
                    {startup.maturity && (
                      <div className="flex items-center">
                        <span className="font-medium text-gray-700 w-20">Stage:</span>
                        <span className="text-gray-600">{startup.maturity}</span>
                      </div>
                    )}
                    {startup.location && startup.location !== "Not specified" && (
                      <div className="flex items-center">
                        <span className="font-medium text-gray-700 w-20">Location:</span>
                        <span className="text-gray-600">{startup.location}</span>
                      </div>
                    )}
                    {startup.website && (
                      <div className="flex items-center">
                        <span className="font-medium text-gray-700 w-20">Website:</span>
                        <a
                          href={startup.website.startsWith('http') ? startup.website : `https://${startup.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#C174F2] hover:underline"
                        >
                          {startup.website}
                        </a>
                      </div>
                    )}
                  </div>

                  {startup.description && startup.description.trim() && (
                    <div className="mt-4">
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {startup.description.length > 200
                          ? `${startup.description.substring(0, 200)}...`
                          : startup.description
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Article footer */}
          <div className="bg-gray-50 px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Published: {formatDate(newsItem.newsDate)}
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/news-catalog')}
                  className="px-4 py-2 bg-[#C174F2] text-white rounded-lg hover:bg-[#A85FD9] transition-colors"
                >
                  More News
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
      <Footer />
    </div>
  );
};

export default NewsArticle;
