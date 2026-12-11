import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import CardNav from '../components/CardNav'
import Footer from '../sections/Footer'
import { getNews } from '../services/newsService'
import { getStartupById } from '../services/startupService'
import { useCachedApi, useCache } from '../hooks/useCache'
import { useAdminCheck } from '../hooks/useAdminCheck'
import loadingSvg from '../assets/loading.svg'

const NewsCatalog = () => {
  const navigate = useNavigate()
  const { stats } = useCache()
  const isAdmin = useAdminCheck()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [startups, setStartups] = useState({}) // Cache for startup data

  // Use cached API hook for news
  const {
    data: allNews = [],
    loading: isLoading,
    error,
    refetch: refetchNews
  } = useCachedApi(
    () => getNews({}),
    [], // Dependencies - empty means only fetch once
    {
      autoRefresh: true,      // Auto-refresh data
      refreshInterval: 300000, // Refresh every 5 minutes (less frequent to reduce storage usage)
      onSuccess: (data) => {
        console.log(`Loaded ${data.length} news items`);
      },
      onError: (err) => {
        console.error('Error loading news:', err);
      }
    }
  );

  // Memoized filtered news for better performance
  const filteredNews = useMemo(() => {
    if (isLoading || !allNews || !Array.isArray(allNews)) {
      return [];
    }

    if (selectedCategory === 'All') {
      return allNews.filter(newsItem => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
          newsItem.title?.toLowerCase().includes(query) ||
          newsItem.content?.toLowerCase().includes(query) ||
          newsItem.category?.toLowerCase().includes(query) ||
          newsItem.location?.toLowerCase().includes(query) ||
          newsItem.author?.toLowerCase().includes(query)
        );
      });
    }

    return allNews.filter(newsItem => {
      const matchesCategory = newsItem.category === selectedCategory;
      if (!searchQuery) return matchesCategory;
      
      const query = searchQuery.toLowerCase();
      const matchesSearch = (
        newsItem.title?.toLowerCase().includes(query) ||
        newsItem.content?.toLowerCase().includes(query) ||
        newsItem.location?.toLowerCase().includes(query) ||
        newsItem.author?.toLowerCase().includes(query)
      );
      return matchesCategory && matchesSearch;
    });
  }, [allNews, selectedCategory, searchQuery, isLoading]);

  // Keep track of loading startups to prevent duplicate requests
  const [loadingStartups, setLoadingStartups] = useState(new Set());

  // Function to load startup data for news items
  const loadStartupForNews = async (startupId) => {
    if (!startupId || startups[startupId] || loadingStartups.has(startupId)) return;

    // Mark as loading to prevent duplicate requests
    setLoadingStartups(prev => new Set(prev).add(startupId));

    try {
      const startup = await getStartupById(startupId);
      setStartups(prev => ({
        ...prev,
        [startupId]: startup
      }));
    } catch (error) {
      console.error(`Failed to load startup ${startupId}:`, error);
      setStartups(prev => ({
        ...prev,
        [startupId]: null
      }));
    } finally {
      // Remove from loading set
      setLoadingStartups(prev => {
        const newSet = new Set(prev);
        newSet.delete(startupId);
        return newSet;
      });
    }
  };

  // Load startup data for all news items (not just filtered ones)
  useEffect(() => {
    if (allNews && allNews.length > 0) {
      // Get unique startup IDs from all news
      const uniqueStartupIds = [...new Set(
        allNews
          .filter(newsItem => newsItem.startupId)
          .map(newsItem => newsItem.startupId)
      )];

      // Load startup data for each unique ID
      uniqueStartupIds.forEach(startupId => {
        loadStartupForNews(startupId);
      });
    }
  }, [allNews]); // Changed dependency from filteredNews to allNews

  // Get unique categories for filter
  const categories = useMemo(() => {
    if (!allNews || !Array.isArray(allNews)) return ['All'];
    return ['All', ...new Set(allNews.map(item => item.category).filter(Boolean))];
  }, [allNews]);

  const handleRefresh = () => {
    refetchNews();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not available'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now - date)
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

      if (diffDays === 0) {
        return 'Today'
      } else if (diffDays === 1) {
        return '1 day ago'
      } else if (diffDays < 7) {
        return `${diffDays} days ago`
      } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7)
        return `${weeks} week${weeks > 1 ? 's' : ''} ago`
      } else {
        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        })
      }
    } catch (error) {
      return 'Invalid date'
    }
  }

  const truncateText = (text, maxLength = 200) => {
    if (!text || text.length <= maxLength) return text

    // Find the last complete sentence within the limit
    const truncated = text.substring(0, maxLength)
    const lastSentence = truncated.lastIndexOf('.')
    const lastSpace = truncated.lastIndexOf(' ')

    // If we found a sentence end within reasonable range, use it
    if (lastSentence > maxLength * 0.7) {
      return text.substring(0, lastSentence + 1)
    }
    // Otherwise, cut at the last word
    if (lastSpace > maxLength * 0.7) {
      return text.substring(0, lastSpace) + '...'
    }
    // Fallback to hard cut
    return truncated + '...'
  }

  const getContentPreview = (newsItem) => {
    // Use content first, then summary, then a fallback
    const content = newsItem.content || newsItem.summary || 'No content available'

    // Remove markdown formatting for preview
    const cleanContent = content
      .replace(/#{1,6}\s/g, '') // Remove headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1') // Remove italic
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links but keep text
      .replace(/`(.*?)`/g, '$1') // Remove code formatting
      .replace(/\n/g, ' ') // Replace newlines with spaces
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim()

    return truncateText(cleanContent, 200)
  }

  const handleNewsClick = (newsId) => {
    navigate(`/news-article/${newsId}`)
  }

  const handleProjectClick = (startupId, e) => {
    e.stopPropagation()
    navigate(`/projects/${startupId}`)
  }

  return (
    <div className='bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10 min-h-screen pt-[2rem]'>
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
      <div className="max-w-4xl mx-auto px-4 pt-24 pb-10">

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

        {/* Header */}
        <div className='text-center mb-8'>
          <h1 className='text-4xl font-bold tracking-tight text-gray-900 mb-4'>
            Startup <span className='text-[#C174F2]'>News Feed</span>
          </h1>
          <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
            Découvrez les dernières actualités de nos startups incubées
          </p>
        </div>

        {/* Search Bar */}
        <div className='mb-6'>
          <div className='relative'>
            <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
              <svg className='h-5 w-5 text-gray-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
              </svg>
            </div>
            <input
              type='text'
              placeholder='Search news, companies, or topics...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-[#C174F2] focus:border-transparent text-base shadow-sm'
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className='absolute inset-y-0 right-0 pr-4 flex items-center'
              >
                <svg className='h-5 w-5 text-gray-400 hover:text-gray-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter */}
        <div className='mb-8'>
          <div className='flex flex-wrap gap-2 justify-center'>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  selectedCategory === category
                    ? 'bg-[#C174F2] text-white shadow-lg'
                    : 'bg-white text-gray-700 border border-gray-300 hover:border-[#C174F2] hover:text-[#C174F2]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Feed Content */}
        <div className='space-y-6'>
          {isLoading ? (
            <div className='flex items-center justify-center min-h-[60vh]'>
              <img src={loadingSvg} alt="Loading" className='h-12 w-12' />
            </div>
          ) : error ? (
            <div className='text-center py-20'>
              <p className='text-red-600 text-lg'>{`Error: ${error}`}</p>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-20">
              <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              <h3 className="text-xl font-medium text-gray-900 mb-2">No news found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            <>
              {/* Results count */}
              <div className='text-center text-gray-600 mb-6'>
                <p>
                  Showing {filteredNews.length} article{filteredNews.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* News Feed */}
              {filteredNews.map((newsItem) => {
                const startup = newsItem.startupId ? startups[newsItem.startupId] : null

                return (
                  <article
                    key={newsItem.id}
                    onClick={() => handleNewsClick(newsItem.id)}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-[#C174F2]/30 transition-all duration-300 cursor-pointer overflow-hidden"
                  >
                    {/* News Image */}
                    {newsItem.hasImage && newsItem.fullImageUrl && (
                      <div className="w-full h-48 overflow-hidden bg-gray-100">
                        <img
                          src={newsItem.fullImageUrl}
                          alt={newsItem.title}
                          className="w-full h-full object-cover object-center"
                          onError={(e) => {
                            e.target.style.display = 'none'
                          }}
                        />
                      </div>
                    )}

                    <div className="p-6">
                      {/* Header with category and date */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {newsItem.category && (
                            <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-700 ring-1 ring-purple-200">
                              {newsItem.category}
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">
                          {formatDate(newsItem.newsDate)}
                        </span>
                      </div>

                      {/* Title */}
                      <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-[#C174F2] transition-colors">
                        {newsItem.title}
                      </h2>

                      {/* Content preview with inline read more */}
                      <div className="text-gray-700 text-base leading-relaxed mb-4">
                        <span>{getContentPreview(newsItem)}</span>
                        {newsItem.content && newsItem.content.length > 200 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleNewsClick(newsItem.id)
                            }}
                            className="ml-2 text-[#C174F2] hover:text-[#A85FD9] font-medium transition-colors"
                          >
                            read more
                          </button>
                        )}
                      </div>

                      {/* Footer with author and metadata */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-4">
                          {/* Author/Startup */}
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                              <path fillRule="evenodd" d="M4 5a2 2 0 012-2v1a1 1 0 102 0V3h3v1a1 1 0 102 0V3a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm8 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                            {startup ? (
                              <button
                                onClick={(e) => handleProjectClick(startup.jebId, e)}
                                className="text-sm text-[#C174F2] hover:underline font-medium"
                              >
                                {startup.name}
                              </button>
                            ) : (
                              <span className="text-sm text-gray-600">{newsItem.author}</span>
                            )}
                          </div>

                          {/* Location */}
                          {newsItem.location && (
                            <div className="flex items-center gap-2">
                              <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                              <span className="text-sm text-gray-600">{newsItem.location}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default NewsCatalog
