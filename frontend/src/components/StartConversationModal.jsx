import React, { useState } from 'react';
import { startDirectMessage } from '../services/messageService';
import { getUserImageUrl } from '../services/userService';

const StartConversationModal = ({ isOpen, onClose, founder, onConversationStarted }) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!founder?.id || isLoading) return;

    setIsLoading(true);
    setError('');

    try {
      // Auto-enable mock mode in development when no token present
      const token = localStorage.getItem('token');
      if (!token && import.meta && import.meta.env && import.meta.env.DEV) {
        localStorage.setItem('USE_MOCK_API', '1');
      }

      const directMessage = await startDirectMessage(founder.id, message.trim());
      setMessage('');
      onConversationStarted(directMessage);
      onClose();
    } catch (error) {
      console.error('Erreur lors du démarrage du message direct:', error);
      setError('Erreur lors du démarrage du message direct. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Contacter le fondateur</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Founder info */}
          <div className="flex items-center space-x-3 mb-6">
            {founder?.has_image && founder?.image_path ? (
              <img
                src={getUserImageUrl(founder.image_path)}
                alt={founder.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 font-medium text-lg">
                  {founder?.name?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
            )}
            <div>
              <h3 className="font-medium text-gray-900">{founder?.name || 'Fondateur'}</h3>
              {founder?.role && (
                <p className="text-sm text-gray-500">{founder.role}</p>
              )}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          {/* Message form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                Message initial (optionnel)
              </label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Bonjour, je suis intéressé par votre projet..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2]"
                disabled={isLoading}
              />
            </div>

            {/* Actions */}
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                disabled={isLoading}
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-2 bg-[#C174F2] text-white rounded-lg hover:bg-[#CB90F1] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Envoi...
                  </div>
                ) : (
                  'Démarrer la conversation'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StartConversationModal;
