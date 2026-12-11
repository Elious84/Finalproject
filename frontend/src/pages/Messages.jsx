import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import CardNav from '../components/CardNav'
import Footer from '../sections/Footer'
import ConversationList from '../components/ConversationList'
import ChatWindow from '../components/ChatWindow'
import LoadingSpinner from '../components/LoadingSpinner'
import { getDirectMessages } from '../services/messageService'
import { mockCurrentUser } from '../data/mockData'

const Messages = () => {
  const [directMessages, setDirectMessages] = useState([])
  const [selectedDirectMessage, setSelectedDirectMessage] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const autoRefreshRef = useRef(null)

  useEffect(() => {
    // Load real user from localStorage; require auth token
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')

    if (!token) {
      navigate('/login')
      return
    }

    if (user) {
      try {
        const parsedUser = JSON.parse(user)
        setCurrentUser(parsedUser)
      } catch (error) {
        console.error('Error parsing user data:', error)
        setCurrentUser(null)
      }
    }

    loadDirectMessages()

    // Start auto-refresh for conversation list every 10 seconds
    startAutoRefresh()

    // Cleanup on unmount
    return () => {
      if (autoRefreshRef.current) {
        clearInterval(autoRefreshRef.current)
      }
    }
  }, [navigate])

  const startAutoRefresh = () => {
    // Clear existing interval
    if (autoRefreshRef.current) {
      clearInterval(autoRefreshRef.current)
    }

    // Start new interval for auto-refresh every 10 seconds
    autoRefreshRef.current = setInterval(() => {
      loadDirectMessages(true) // Silent refresh
    }, 10000)
  }

  useEffect(() => {
    // Check if there's a directMessage or conversation ID in the URL params
    const idParam = searchParams.get('directMessage') || searchParams.get('conversation')
    if (idParam && directMessages.length > 0) {
      const id = parseInt(idParam)
      const directMessage = directMessages.find(dm => dm.id === id)
      if (directMessage) {
        setSelectedDirectMessage(directMessage)
      }
    }
  }, [searchParams, directMessages])

  const loadDirectMessages = async (silent = false) => {
    if (!silent) {
      setIsLoading(true)
    }
    try {
      const data = await getDirectMessages()
      setDirectMessages(data)
    } catch (error) {
      console.error('Error loading direct messages:', error)
      if (!silent) {
        setError('Error loading direct messages')
      }
    } finally {
      if (!silent) {
        setIsLoading(false)
      }
    }
  }

  const handleSelectDirectMessage = (directMessage) => {
    setSelectedDirectMessage(directMessage)
    // Close mobile menu when selecting a conversation on mobile
    setIsMobileMenuOpen(false)
    // Update URL without triggering navigation
    const newUrl = new URL(window.location)
    newUrl.searchParams.set('directMessage', directMessage.id)
    window.history.replaceState({}, '', newUrl)
  }

  const handleNewMessage = (message) => {
    // Update only the specific conversation's last message instead of reloading everything
    if (message.conversationId) {
      setDirectMessages(prev => prev.map(dm =>
        dm.id === message.conversationId
          ? {
              ...dm,
              last_message: {
                id: message.id,
                content: message.content,
                sender_id: message.sender_id,
                created_at: message.created_at
              },
              updated_at: message.created_at,
              // Reset unread count for current user since they just sent a message
              unread_count: dm.user1_id === currentUser?.id ? 0 : dm.unread_count
            }
          : dm
      ));
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size={48} className="text-[#C174F2]" />
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-pink-100 via-slate-50 to-[#C174F2]/10 min-h-screen">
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
      <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 sm:py-10 pt-24">

        <div className="pt-20 sm:pt-8">
          <h1 className='text-2xl sm:text-4xl font-bold tracking-tight text-gray-900 pb-2 sm:pb-4'>
            Messages
          </h1>
          <p className='text-sm sm:text-base text-gray-600 pb-4 sm:pb-6'>
            Start meaningful conversations, build valuable connections, and grow together with <span className='text-[#C174F2]'>like-minded innovators</span>.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 mx-2 sm:mx-0">
            {error}
          </div>
        )}

        {/* Mobile toggle button */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex items-center justify-center w-full p-3 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.955 8.955 0 01-4.126-.98L3 21l1.98-5.874A8.955 8.955 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
            </svg>
            <span className="font-medium text-gray-700">
              {selectedDirectMessage ? `Chat with ${selectedDirectMessage.user2?.firstname || selectedDirectMessage.user2?.name || 'User'}` : 'Select Contact'}
            </span>
            <svg className={`w-4 h-4 ml-auto transition-transform ${isMobileMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Chat interface - Responsive layout */}
        <div className="bg-white rounded-lg sm:rounded-xl shadow-lg border border-gray-200 overflow-hidden h-[calc(100vh-180px)] sm:h-[70vh]">
          <div className="flex h-full relative">
            {/* DirectMessages sidebar */}
            <div className={`${
              isMobileMenuOpen || !selectedDirectMessage ? 'w-full' : 'hidden'
            } lg:w-1/3 lg:block border-r border-gray-200 flex flex-col h-full bg-white`}>
              <div className="p-3 sm:p-4 border-b border-gray-200 bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900 text-sm sm:text-base">Contacts</h2>
                    {directMessages.length > 0 && (
                      <p className="text-xs sm:text-sm text-gray-500 mt-1">{directMessages.length} contact{directMessages.length > 1 ? 's' : ''}</p>
                    )}
                  </div>
                  {/* Close button for mobile */}
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="lg:hidden p-1 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <ConversationList
                  conversations={directMessages}
                  selectedConversation={selectedDirectMessage}
                  onSelectConversation={handleSelectDirectMessage}
                  currentUserId={currentUser?.id}
                />
              </div>
            </div>

            {/* Chat window */}
            <div className={`${
              !isMobileMenuOpen && selectedDirectMessage ? 'w-full' : 'hidden'
            } lg:w-2/3 lg:block flex flex-col h-full min-h-0`}>
              {/* Mobile back button */}
              <div className="lg:hidden border-b border-gray-200 p-3 bg-white flex items-center">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="p-1 rounded-md hover:bg-gray-100 transition-colors mr-3"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div className="flex items-center">
                  {selectedDirectMessage?.user2?.image_url ? (
                    <img
                      src={selectedDirectMessage.user2.image_url.startsWith('data:') ? selectedDirectMessage.user2.image_url : `data:image/jpeg;base64,${selectedDirectMessage.user2.image_url}`}
                      alt={selectedDirectMessage.user2.name}
                      className="w-8 h-8 rounded-full object-cover mr-3"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center mr-3">
                      <span className="text-gray-600 text-sm font-medium">
                        {selectedDirectMessage?.user2?.name?.charAt(0)?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium text-gray-900 text-sm">
                      {selectedDirectMessage?.user2?.firstname && selectedDirectMessage?.user2?.name 
                        ? `${selectedDirectMessage.user2.firstname} ${selectedDirectMessage.user2.name}`
                        : selectedDirectMessage?.user2?.name || 'Unknown user'}
                    </h3>
                  </div>
                </div>
              </div>
              
              <ChatWindow
                conversation={selectedDirectMessage}
                currentUser={currentUser}
                onNewMessage={handleNewMessage}
              />
            </div>
          </div>
        </div>

        {/* Help text */}
        <div className="py-3 text-center px-2 sm:px-0">
          <p className="text-gray-500 text-xs sm:text-sm">
            To start a new conversation, visit the{' '}
            <a href="/projects-catalog" className="text-[#C174F2] hover:underline">
              projects page
            </a>{' '}
            and click on a founder's name.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default Messages