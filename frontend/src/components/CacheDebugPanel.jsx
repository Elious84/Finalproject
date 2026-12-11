import React, { useState } from 'react';
import { useCache, useCacheDebug } from '../hooks/useCache';

/**
 * Cache Debug Panel Component
 * Shows cache statistics, entries, and provides cache management controls
 */
const CacheDebugPanel = () => {
  const { stats, clearCache, invalidateByType } = useCache();
  const { entries, isVisible, toggleDebug } = useCacheDebug();
  const [selectedType, setSelectedType] = useState('all');

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatSize = (size) => {
    if (size < 1024) return `${size} B`;
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getTypeFromKey = (key) => {
    if (key.includes('/news')) return 'news';
    if (key.includes('/startups')) return 'startups';
    if (key.includes('/users')) return 'users';
    if (key.includes('/events')) return 'events';
    if (key.includes('/messages')) return 'messages';
    if (key.includes('/investors')) return 'investors';
    return 'other';
  };

  const filteredEntries = entries.filter(entry =>
    selectedType === 'all' || getTypeFromKey(entry.key) === selectedType
  );

  const cacheTypes = ['all', 'news', 'startups', 'users', 'events', 'messages', 'investors'];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      <button
        onClick={toggleDebug}
        className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg mb-2"
        title="Toggle Cache Debug Panel"
      >
        📊
      </button>

      {/* Debug Panel */}
      {isVisible && (
        <div className="bg-white border border-gray-300 rounded-lg shadow-2xl w-96 max-h-96 overflow-hidden">
          {/* Header */}
          <div className="bg-gray-100 p-3 border-b flex justify-between items-center">
            <h3 className="font-semibold text-sm">Cache Debug Panel</h3>
            <button
              onClick={toggleDebug}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {/* Stats */}
          <div className="p-3 border-b bg-gray-50">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <strong>Hit Rate:</strong> {stats.hitRate}
              </div>
              <div>
                <strong>Cache Size:</strong> {stats.cacheSize} entries
              </div>
              <div>
                <strong>Memory:</strong> {stats.memoryUsage}
              </div>
              <div>
                <strong>Requests:</strong> {stats.totalRequests}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="p-3 border-b">
            <div className="flex gap-2 mb-2">
              <button
                onClick={clearCache}
                className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 text-xs rounded"
              >
                Clear All
              </button>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="border border-gray-300 px-2 py-1 text-xs rounded"
              >
                {cacheTypes.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {selectedType !== 'all' && (
              <button
                onClick={() => invalidateByType(selectedType)}
                className="bg-orange-500 hover:bg-orange-600 text-white px-2 py-1 text-xs rounded"
              >
                Clear {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)}
              </button>
            )}
          </div>

          {/* Cache Entries */}
          <div className="overflow-y-auto max-h-48">
            {filteredEntries.length === 0 ? (
              <div className="p-3 text-xs text-gray-500 text-center">
                No cache entries found
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredEntries.map((entry, index) => (
                  <div key={index} className="p-2 hover:bg-gray-50">
                    <div className="text-xs">
                      <div className="font-medium truncate" title={entry.key}>
                        {entry.key.split(':')[1]?.replace('/api/jeb/', '') || entry.key}
                      </div>
                      <div className="text-gray-500 mt-1">
                        <span className="mr-2">
                          Hits: {entry.accessCount}
                        </span>
                        <span className="mr-2">
                          Size: {formatSize(entry.dataSize)}
                        </span>
                      </div>
                      <div className="text-gray-400 text-xs">
                        Last: {formatTime(entry.lastAccessed)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CacheDebugPanel;
