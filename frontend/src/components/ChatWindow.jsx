import React, { useState, useEffect, useRef } from 'react';
import { getMessages, sendMessage, markConversationAsRead } from '../services/messageService';
import { getUserImageUrl, getUserById } from '../services/userService';
import LoadingSpinner from './LoadingSpinner';

const ChatWindow = ({ conversation, currentUser, onNewMessage }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const autoRefreshRef = useRef(null);

  // Resolve other user details (use backend-provided data)
  const [otherUser, setOtherUser] = useState(conversation?.user2 || null);

  useEffect(() => {
    if (conversation?.id) {
      loadMessages();
      markAsRead();
      
      // Start auto-refresh for messages every 3 seconds
      startAutoRefresh();
    }
    
    // Cleanup auto-refresh when conversation changes or component unmounts
    return () => {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current);
      }
    };
  }, [conversation?.id]);

  const startAutoRefresh = () => {
    // Clear existing interval
    if (autoRefreshRef.current) {
      clearInterval(autoRefreshRef.current);
    }
    
    // Start new interval for auto-refresh every 3 seconds
    autoRefreshRef.current = setInterval(() => {
      if (conversation?.id) {
        loadMessages(true); // Silent refresh without loading state
      }
    }, 3000);
  };

  useEffect(() => {
    // Set other user from conversation data (backend now provides full user info)
    if (conversation?.user2) {
      setOtherUser(conversation.user2);
    } else if (conversation) {
      // Fallback for older conversations without user2 data
      const currentId = Number(currentUser?.id);
      const user1Id = Number(conversation.user1_id);
      const user2Id = Number(conversation.user2_id);
      
      let otherUserId = undefined;
      if (!Number.isNaN(currentId)) {
        if (currentId === user1Id && !Number.isNaN(user2Id)) otherUserId = user2Id;
        else if (currentId === user2Id && !Number.isNaN(user1Id)) otherUserId = user1Id;
      }
      
      if (otherUserId) {
        setOtherUser({ 
          id: otherUserId, 
          name: `User ${otherUserId}`, 
          firstname: '',
          role: 'user', 
          has_image: false, 
          image_path: null,
          image_url: null
        });
      } else {
        setOtherUser(null);
      }
    } else {
      setOtherUser(null);
    }
  }, [conversation, currentUser]);

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive, but only if user was already at the bottom
    const container = messagesContainerRef.current;
    if (container && messages.length > 0) {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
      
      if (isAtBottom) {
        // Small delay to ensure content is rendered
        setTimeout(() => scrollToBottom('smooth'), 100);
      }
    }
  }, [messages]);

  useEffect(() => {
    // Force scroll to bottom when conversation changes
    if (conversation?.id) {
      setTimeout(() => scrollToBottom('auto'), 200);
    }
  }, [conversation?.id]);

  // Scroll detection to show/hide scroll-to-bottom button
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100; // 100px threshold
      setShowScrollButton(!isAtBottom);
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const loadMessages = async (silent = false) => {
    if (!conversation?.id) return;

    if (!silent) {
      setIsLoading(true);
    }
    
    try {
      const data = await getMessages(conversation.id);
      setMessages(data);
    } catch (error) {
      console.error('Erreur lors du chargement des messages:', error);
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  const markAsRead = async () => {
    if (!conversation?.id) return;

    try {
      await markConversationAsRead(conversation.id);
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
    }
  };

  const scrollToBottom = (behavior = 'smooth') => {
    console.log('scrollToBottom called with behavior:', behavior); // Debug log
    if (messagesEndRef.current) {
      console.log('Scrolling to element:', messagesEndRef.current); // Debug log
      messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
    }
    
    // Alternative scroll method
    if (messagesContainerRef.current) {
      const container = messagesContainerRef.current;
      console.log('Container scroll info:', {
        scrollTop: container.scrollTop,
        scrollHeight: container.scrollHeight,
        clientHeight: container.clientHeight
      });
      
      if (behavior === 'auto') {
        container.scrollTop = container.scrollHeight;
      } else {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  };

  const forceScrollToBottom = () => {
    scrollToBottom('smooth');
    setShowScrollButton(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    console.log('handleSendMessage called'); // Debug log
    
    if (!newMessage.trim() || !conversation?.id || isSending) {
      console.log('Early return:', { newMessage: newMessage.trim(), conversationId: conversation?.id, isSending });
      return;
    }

    const messageContent = newMessage.trim();
    setNewMessage(''); // Clear input immediately for better UX
    setIsSending(true);
    
    try {
      console.log('Sending message:', messageContent); // Debug log
      const sentMessage = await sendMessage(conversation.id, messageContent);
      console.log('Message sent successfully:', sentMessage); // Debug log
      
      // Add the message to local state immediately
      setMessages(prev => [...prev, sentMessage]);
      
      // Force scroll to bottom when sending a message
      setTimeout(() => scrollToBottom('auto'), 50);
      
      // Notify parent with minimal data (just the message content for updating last message)
      if (onNewMessage) {
        onNewMessage({
          ...sentMessage,
          conversationId: conversation.id
        });
      }
      
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
      // Restore message in input if sending failed
      setNewMessage(messageContent);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const formatMessageTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // Helper function to render user avatar
  const renderAvatar = (user, isCurrentUser = false) => {
    const size = 'w-8 h-8';
    
    if (user?.image_url) {
      return (
        <img
          src={user.image_url.startsWith('data:') ? user.image_url : `data:image/jpeg;base64,${user.image_url}`}
          alt={user.name}
          className={`${size} rounded-full object-cover`}
          onError={(e) => {
            console.log('Avatar image failed to load for user:', user.id);
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      );
    } else if (user?.has_image && user?.image_path) {
      return (
        <img
          src={getUserImageUrl(user.image_path)}
          alt={user.name}
          className={`${size} rounded-full object-cover`}
          onError={(e) => {
            console.log('Avatar path failed to load for user:', user.id);
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      );
    }
    
    // Default avatar with initials
    return (
      <div className={`${size} bg-gray-300 rounded-full flex items-center justify-center`}>
        <span className="text-gray-600 text-sm font-medium">
          {user?.name?.charAt(0)?.toUpperCase() || user?.firstname?.charAt(0)?.toUpperCase() || '?'}
        </span>
      </div>
    );
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center p-4">
          <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
            <svg className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 21l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
          </div>
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">Select a contact</h3>
          <p className="text-gray-500 text-xs sm:text-sm px-4">
            Choose a contact from the list to start a conversation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white h-full">
      {/* Header - Hidden on mobile as it's handled by Messages.jsx */}
      <div className="hidden lg:block border-b border-gray-200 p-4 bg-white flex-shrink-0">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          {otherUser?.image_url ? (
            <img
              src={otherUser.image_url.startsWith('data:') ? otherUser.image_url : `data:image/jpeg;base64,${otherUser.image_url}`}
              alt={otherUser.name}
              className="w-10 h-10 rounded-full object-cover"
              onError={(e) => {
                console.log('ChatWindow - Base64 image failed to load for user:', otherUser.id, 'URL length:', otherUser.image_url?.length);
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : otherUser?.has_image && otherUser?.image_path ? (
            <img
              src={getUserImageUrl(otherUser.image_path)}
              alt={otherUser.name}
              className="w-10 h-10 rounded-full object-cover"
              onError={(e) => {
                console.log('ChatWindow - Image path failed to load for user:', otherUser.id, 'path:', otherUser.image_path);
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center" style={{display: (otherUser?.image_url || (otherUser?.has_image && otherUser?.image_path)) ? 'none' : 'flex'}}>
            <span className="text-gray-600 font-medium">
              {otherUser?.name?.charAt(0)?.toUpperCase() || otherUser?.firstname?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>

          {/* User info */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {otherUser?.firstname && otherUser?.name 
                ? `${otherUser.firstname} ${otherUser.name}`
                : otherUser?.name || 'Unknown user'}
            </h2>
            {otherUser?.role && (
              <p className="text-sm text-gray-500">{otherUser.role}</p>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 relative overflow-hidden">
        <div 
          ref={messagesContainerRef}
          className="h-full overflow-y-auto p-2 sm:p-4 space-y-2 sm:space-y-4"
          style={{ 
            scrollBehavior: 'smooth',
            overscrollBehavior: 'contain'
          }}
        >
          {isLoading ? (
            <div className="flex justify-center">
              <LoadingSpinner size={32} className="text-[#C174F2]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center text-gray-500 py-4 sm:py-8">
              <p className="text-sm sm:text-base">No messages with this contact.</p>
              <p className="text-xs sm:text-sm mt-1">Be the first to send a message!</p>
            </div>
          ) : (
            messages.map((message) => {
              // Robust self-detection: prefer currentUser.id, fallback to conversation.user1_id
              const selfId = Number(currentUser?.id ?? conversation?.user1_id);
              const isCurrentUser = Number(message.sender_id) === selfId;
              const messageUser = isCurrentUser ? currentUser : otherUser;

              return (
                <div
                  key={message.id}
                  className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-2 sm:mb-4`}
                >
                  <div className={`flex max-w-[85%] sm:max-w-xs lg:max-w-md ${isCurrentUser ? 'flex-row-reverse items-end' : 'flex-row items-end'}`}>
                    {/* Avatar - show for both users */}
                    <div className={`flex-shrink-0 ${isCurrentUser ? 'ml-1 sm:ml-2' : 'mr-1 sm:mr-2'}`}>
                      {renderAvatar(messageUser, isCurrentUser)}
                    </div>

                    {/* Message bubble */}
                    <div className={`px-2 sm:px-4 py-2 rounded-lg max-w-full ${
                      isCurrentUser
                        ? 'bg-[#C174F2] text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      {/* Sender name */}
                      <p className={`text-xs font-medium mb-1 ${
                        isCurrentUser ? 'text-purple-200' : 'text-gray-600'
                      }`}>
                        {isCurrentUser 
                          ? (currentUser?.firstname && currentUser?.name 
                              ? `${currentUser.firstname} ${currentUser.name}` 
                              : currentUser?.name || 'You')
                          : (otherUser?.firstname && otherUser?.name 
                              ? `${otherUser.firstname} ${otherUser.name}` 
                              : otherUser?.name || 'Unknown user')
                        }
                      </p>
                      <p className="text-xs sm:text-sm break-words">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        isCurrentUser ? 'text-purple-200' : 'text-gray-500'
                      }`}>
                        {formatMessageTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        <div ref={messagesEndRef} style={{ height: '1px', width: '100%' }} />
        </div>
        
        {/* Scroll to bottom button */}
        {showScrollButton && (
          <button
            onClick={forceScrollToBottom}
            className="absolute bottom-4 right-4 bg-[#C174F2] hover:bg-[#CB90F1] text-white p-2 rounded-full shadow-lg transition-colors z-10"
            title="Go to bottom of conversation"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>
        )}
      </div>

      {/* Message input */}
      <div className="border-t border-gray-200 p-2 sm:p-4 bg-white flex-shrink-0">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C174F2] focus:border-[#C174F2] text-sm sm:text-base"
            disabled={isSending}
          />
          <button
            type="button"
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || isSending}
            className="px-3 sm:px-4 py-2 bg-[#C174F2] text-white rounded-lg hover:bg-[#CB90F1] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
          >
            {isSending ? (
              <LoadingSpinner size={20} className="text-white" />
            ) : (
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m5 12 14-7-14 7v5l7-7-7 2z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
