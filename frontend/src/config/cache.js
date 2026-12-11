/**
 * Cache configuration for different data types
 */

export const CACHE_CONFIG = {
  // TTL values in milliseconds
  TTL: {
    NEWS: 5 * 60 * 1000,        // 5 minutes for news
    STARTUPS: 10 * 60 * 1000,   // 10 minutes for startups
    USERS: 15 * 60 * 1000,      // 15 minutes for users
    EVENTS: 5 * 60 * 1000,      // 5 minutes for events
    MESSAGES: 1 * 60 * 1000,    // 1 minute for messages
    INVESTORS: 30 * 60 * 1000,  // 30 minutes for investors
    DEFAULT: 10 * 60 * 1000     // 10 minutes default
  },

  // Cache keys patterns for invalidation
  INVALIDATION_PATTERNS: {
    NEWS: {
      ALL: /^GET:.*\/api\/jeb\/news.*/,
      SPECIFIC: (id) => `GET:/api/jeb/news/${id}:`
    },
    STARTUPS: {
      ALL: /^GET:.*\/api\/jeb\/startups.*/,
      SPECIFIC: (id) => `GET:/api/jeb/startups/${id}:`,
      USER_RELATIONS: /^GET:.*\/api\/jeb\/user-startups.*/
    },
    USERS: {
      ALL: /^GET:.*\/api\/jeb\/users.*/,
      SPECIFIC: (id) => `GET:/api/jeb/users/${id}:`,
      USER_RELATIONS: /^GET:.*\/api\/jeb\/user-startups.*/
    },
    EVENTS: {
      ALL: /^GET:.*\/api\/jeb\/events.*/,
      SPECIFIC: (id) => `GET:/api/jeb/events/${id}:`
    },
    MESSAGES: {
      ALL: /^GET:.*\/api\/jeb\/messages.*/,
      CONVERSATIONS: /^GET:.*\/api\/jeb\/conversations.*/
    },
    INVESTORS: {
      ALL: /^GET:.*\/api\/jeb\/investors.*/,
      SPECIFIC: (id) => `GET:/api/jeb/investors/${id}:`
    }
  },

  // Cache storage options
  STORAGE: {
    PERSIST_TO_LOCALSTORAGE: true,
    MAX_MEMORY_SIZE: 50 * 1024 * 1024, // 50MB max
    CLEANUP_INTERVAL: 60 * 1000 // Clean every minute
  },

  // Debug options
  DEBUG: {
    ENABLED: process.env.NODE_ENV === 'development',
    LOG_HITS: true,
    LOG_MISSES: true,
    LOG_INVALIDATIONS: true
  }
};

export default CACHE_CONFIG;
