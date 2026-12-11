import React from 'react';
import { getUserImageUrl } from '../services/userService';

const ConversationList = ({ conversations, selectedConversation, onSelectConversation, currentUserId }) => {
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { day: '2-digit', month: '2-digit' });
    }
  };

  const truncateMessage = (message, maxLength = 50) => {
    if (!message) return '';
    return message.length > maxLength ? message.substring(0, maxLength) + '...' : message;
  };

  if (conversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 21l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No messages</h3>
          <p className="text-gray-500 text-xs sm:text-sm px-4">
            Start a conversation by contacting a founder from the projects page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((directMessage) => {
        // Compute other user robustly when user2 is missing
        const user1Id = Number(directMessage.user1_id);
        const user2Id = Number(directMessage.user2_id);
        const currentIdNum = Number(currentUserId);
        let otherUser = directMessage.user2;
        if (!otherUser) {
          const otherId = currentIdNum === user1Id ? user2Id : user1Id;
          otherUser = { id: otherId, name: `User ${otherId}`, firstname: '', role: undefined, has_image: false, image_path: null };
        }

        // Create display name with firstname + name
        const displayName = otherUser?.firstname && otherUser?.name
          ? `${otherUser.firstname} ${otherUser.name}`
          : otherUser?.name || 'Unknown user';
        
        // Debug logging to see what data we have
        console.log('ConversationList - otherUser data:', {
          id: otherUser?.id,
          name: otherUser?.name,
          firstname: otherUser?.firstname,
          has_image: otherUser?.has_image,
          image_path: otherUser?.image_path,
          image_url: otherUser?.image_url,
          image_url_length: otherUser?.image_url ? otherUser.image_url.length : 0,
          image_url_preview: otherUser?.image_url ? otherUser.image_url.substring(0, 50) + '...' : 'none'
        });
        
        const isSelected = selectedConversation?.id === directMessage.id;
        const hasUnreadMessages = directMessage.unread_count > 0;

        return (
          <div
            key={directMessage.id}
            onClick={() => onSelectConversation(directMessage)}
            className={`p-3 sm:p-4 border-b border-gray-200 cursor-pointer transition-colors hover:bg-gray-50 ${
              isSelected ? 'bg-[#C174F2]/5 border-r-2 border-r-[#C174F2]' : ''
            }`}
          >
            <div className="flex items-start space-x-2 sm:space-x-3">
              {/* Avatar */}
              <div className="flex-shrink-0">
                {otherUser?.image_url ? (
                  <img
                    src={otherUser.image_url.startsWith('data:') ? otherUser.image_url : `data:image/jpeg;base64,${otherUser.image_url}`}
                    alt={otherUser.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                    onError={(e) => {
                      console.log('Base64 image failed to load for user:', otherUser.id, 'URL length:', otherUser.image_url?.length);
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : otherUser?.has_image && otherUser?.image_path ? (
                  <img
                    src={getUserImageUrl(otherUser.image_path)}
                    alt={otherUser.name}
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                    onError={(e) => {
                      console.log('Image path failed to load for user:', otherUser.id, 'path:', otherUser.image_path);
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-300 rounded-full flex items-center justify-center" style={{display: (otherUser?.image_url || (otherUser?.has_image && otherUser?.image_path)) ? 'none' : 'flex'}}>
                  <span className="text-gray-600 font-medium text-sm sm:text-lg">
                    {otherUser?.name?.charAt(0)?.toUpperCase() || otherUser?.firstname?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                </div>
              </div>

              {/* Contact info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className={`text-sm font-medium truncate ${hasUnreadMessages ? 'text-gray-900' : 'text-gray-700'}`}>
                    {displayName}
                  </h3>
                  <div className="flex items-center space-x-1 sm:space-x-2">
                    {directMessage.last_message?.created_at && (
                      <span className="text-xs text-gray-500">
                        {formatTime(directMessage.last_message.created_at)}
                      </span>
                    )}
                    {hasUnreadMessages && (
                      <div className="bg-[#C174F2] text-white text-xs rounded-full px-1.5 sm:px-2 py-0.5 sm:py-1 min-w-[1rem] sm:min-w-[1.25rem] h-4 sm:h-5 flex items-center justify-center">
                        {directMessage.unread_count}
                      </div>
                    )}
                  </div>
                </div>

                {otherUser?.role && (
                  <p className="text-xs text-gray-500 mb-1 hidden sm:block">{otherUser.role}</p>
                )}

                {directMessage.last_message && (
                  <p className={`text-xs sm:text-sm text-gray-600 truncate ${hasUnreadMessages ? 'font-medium' : ''}`}>
                    {directMessage.last_message.sender_id === currentUserId ? 'You: ' : ''}
                    {truncateMessage(directMessage.last_message.content, window.innerWidth < 640 ? 30 : 50)}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ConversationList;
