import { API_BASE_URL } from '../config/api';
import { mockDirectMessages, mockMessages, mockCurrentUser } from '../data/mockData';

// Explicit mock toggle via localStorage flag
const USE_MOCK_DATA = Boolean(localStorage.getItem('USE_MOCK_API'))

/**
 * Get all direct message threads for the current user
 * @returns {Promise<Array>} Promise that resolves to an array of direct message threads
 */
export const getDirectMessages = async () => {
  if (USE_MOCK_DATA) {
    // Return mock data for development
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockDirectMessages), 500);
    });
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/api/jeb/direct-messages`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : (data.data ? data.data : []);

  } catch (error) {
    console.error("Error fetching direct messages:", error);
    throw new Error(`Failed to fetch direct messages: ${error.message}`);
  }
};

/**
 * Get messages for a specific direct message thread
 * @param {number} directMessageId - The ID of the direct message thread
 * @returns {Promise<Array>} Promise that resolves to an array of messages
 */
export const getMessages = async (directMessageId) => {
  if (USE_MOCK_DATA) {
    // Return mock data for development
    return new Promise((resolve) => {
      setTimeout(() => {
        const messages = mockMessages[directMessageId] || [];
        resolve(messages);
      }, 300);
    });
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/api/jeb/direct-messages/${directMessageId}/messages`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : (data.data ? data.data : []);

  } catch (error) {
    console.error("Error fetching messages:", error);
    throw new Error(`Failed to fetch messages: ${error.message}`);
  }
};

/**
 * Send a message in a direct message thread
 * @param {number} directMessageId - The ID of the direct message thread
 * @param {string} content - The message content
 * @returns {Promise<Object>} Promise that resolves to the sent message
 */
export const sendMessage = async (directMessageId, content) => {
  console.log('sendMessage called with:', { directMessageId, content }); // Debug log
  
  if (USE_MOCK_DATA) {
    // Simulate sending a message
    return new Promise((resolve) => {
      setTimeout(() => {
        const directMessage = mockDirectMessages.find(dm => dm.id === directMessageId);
        const receiverId = directMessage ? directMessage.user2_id : 2;

        const newMessage = {
          id: Date.now(),
          direct_message_id: directMessageId,
          sender_id: mockCurrentUser.id,
          receiver_id: receiverId,
          content: content,
          created_at: new Date().toISOString()
        };

        // Add to mock data
        if (!mockMessages[directMessageId]) {
          mockMessages[directMessageId] = [];
        }
        mockMessages[directMessageId].push(newMessage);

        // Update last message in direct message thread
        if (directMessage) {
          directMessage.last_message = newMessage;
          directMessage.updated_at = newMessage.created_at;
        }

        resolve(newMessage);
      }, 500);
    });
  }

  try {
    const token = localStorage.getItem('token');
    console.log('Token exists:', !!token); // Debug log

    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('Making API call to:', `${API_BASE_URL}/api/jeb/direct-messages/${directMessageId}/messages`); // Debug log

    const response = await fetch(`${API_BASE_URL}/api/jeb/direct-messages/${directMessageId}/messages`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ content })
    });

    console.log('API response status:', response.status); // Debug log

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error response:', errorText); // Debug log
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    console.log('API response data:', result); // Debug log
    return result;

  } catch (error) {
    console.error("Error sending message:", error);
    throw new Error(`Failed to send message: ${error.message}`);
  }
};

/**
 * Start a new direct message thread with a user
 * @param {number} userId - The ID of the user to start messaging with
 * @param {string} initialMessage - Optional initial message
 * @returns {Promise<Object>} Promise that resolves to the created direct message thread
 */
export const startDirectMessage = async (userId, initialMessage = '') => {
  if (USE_MOCK_DATA) {
    // Simulate starting a direct message thread
    return new Promise((resolve) => {
      setTimeout(() => {
        const newDirectMessageId = mockDirectMessages.length + 1;
        const targetUser = { id: userId, name: `User ${userId}`, role: "Founder" };

        const newDirectMessage = {
          id: newDirectMessageId,
          user1_id: mockCurrentUser.id,
          user2_id: userId,
          user2: targetUser,
          last_message: null,
          unread_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        if (initialMessage) {
          const firstMessage = {
            id: Date.now(),
            direct_message_id: newDirectMessageId,
            sender_id: mockCurrentUser.id,
            receiver_id: userId,
            content: initialMessage,
            created_at: new Date().toISOString()
          };

          mockMessages[newDirectMessageId] = [firstMessage];
          newDirectMessage.last_message = firstMessage;
        } else {
          mockMessages[newDirectMessageId] = [];
        }

        mockDirectMessages.push(newDirectMessage);
        resolve(newDirectMessage);
      }, 800);
    });
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/api/jeb/direct-messages`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        user_id: userId,
        initial_message: initialMessage
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    return await response.json();

  } catch (error) {
    console.error("Error starting direct message:", error);
    throw new Error(`Failed to start direct message: ${error.message}`);
  }
};

/**
 * Mark a direct message thread as read
 * @param {number} directMessageId - The ID of the direct message thread
 * @returns {Promise<Object>} Promise that resolves to the updated direct message thread
 */
export const markDirectMessageAsRead = async (directMessageId) => {
  if (USE_MOCK_DATA) {
    // Simulate marking as read
    return new Promise((resolve) => {
      setTimeout(() => {
        const directMessage = mockDirectMessages.find(dm => dm.id === directMessageId);
        if (directMessage) {
          directMessage.unread_count = 0;
        }
        resolve(directMessage);
      }, 200);
    });
  }

  try {
    const token = localStorage.getItem('token');

    const response = await fetch(`${API_BASE_URL}/api/jeb/direct-messages/${directMessageId}/read`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} - ${response.statusText}`);
    }

    return await response.json();

  } catch (error) {
    console.error("Error marking direct message as read:", error);
    throw new Error(`Failed to mark direct message as read: ${error.message}`);
  }
};

// Legacy aliases for compatibility (will be removed)
export const getConversations = getDirectMessages;
export const startConversation = startDirectMessage;
export const markConversationAsRead = markDirectMessageAsRead;
