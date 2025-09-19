import React, { useState, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import Sidebar from './components/Sidebar';
import AdvancedSearchBar from './components/AdvancedSearchBar';
import SearchResults from './components/SearchResults';
import SimpleDashboard from './components/SimpleDashboard';
import ThemeToggle from './components/ThemeToggle';
import APIKeyModal from './components/APIKeyModal';
import APIKeyStatus from './components/APIKeyStatus';
import { ThemeProvider } from './contexts/ThemeContext';
import { ChatMessage, SystemStats, ConversationResponse, SearchResponse, BookmarkResponse } from './types';
import { apiService } from './services/api';
import { notificationService } from './services/notifications';
import { Heart, AlertCircle, Search, MessageSquare, BarChart3 } from 'lucide-react';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [isHealthy, setIsHealthy] = useState<boolean>(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  
  // Search states
  const [currentView, setCurrentView] = useState<'chat' | 'search' | 'dashboard'>('chat');
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  
  // API Key management states
  const [showAPIKeyModal, setShowAPIKeyModal] = useState(false);
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);
  
  const [userSession] = useState(() => {
    const saved = localStorage.getItem('health-rag-session');
    return saved || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  });// In production, use actual user authentication

  // API Key management functions
  const handleAPIKeySubmit = async (apiKey: string) => {
    setIsValidatingKey(true);
    setApiKeyError(null);

    try {
      const response = await fetch('/api/validate-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          api_key: apiKey,
          session_id: userSession
        })
      });

      const result = await response.json();

      if (result.is_valid) {
        // Store key info locally for status display
        localStorage.setItem(`user_api_key_${userSession}`, 'true');
        setShowAPIKeyModal(false);
        setApiKeyError(null);
        
        // Show success notification
        if (notificationsEnabled) {
          notificationService.showNotification(
            'API Key Added',
            { body: 'Your API key has been validated and is now active.' }
          );
        }
      } else {
        setApiKeyError(result.error_message || 'Invalid API key');
      }
    } catch (error) {
      console.error('API key validation failed:', error);
      setApiKeyError('Failed to validate API key. Please try again.');
    } finally {
      setIsValidatingKey(false);
    }
  };

  // Check system health on startup
  useEffect(() => {
    checkSystemHealth();
    loadSystemStats();
    loadConversations();
    initializeNotifications();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const initializeNotifications = async () => {
    if (notificationService.isSupported()) {
      const permission = await notificationService.requestPermission();
      setNotificationsEnabled(permission);
      
      if (permission) {
        // Show welcome notification on first visit
        const hasShownWelcome = localStorage.getItem('notification-welcome-shown');
        if (!hasShownWelcome) {
          setTimeout(() => {
            notificationService.showWelcomeNotification();
            localStorage.setItem('notification-welcome-shown', 'true');
          }, 2000);
        }
      }
    }
  };

  const checkSystemHealth = async () => {
    try {
      const health = await apiService.checkHealth();
      setIsHealthy(health.rag_initialized);
    } catch (error) {
      console.error('Health check failed:', error);
      setIsHealthy(false);
    }
  };

  const loadSystemStats = async () => {
    try {
      const stats = await apiService.getStats();
      setSystemStats(stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadConversations = async () => {
    try {
      const convs = await apiService.getConversations();
      setConversations(convs);
      
      // If no current conversation and we have conversations, load the most recent one
      if (!currentConversationId && convs.length > 0) {
        await loadConversation(convs[0].id);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  };

  const loadConversation = async (conversationId: string) => {
    try {
      const messages = await apiService.getConversationMessages(conversationId);
      
      // Convert MessageResponse to ChatMessage format
      const chatMessages: ChatMessage[] = messages.map(msg => ({
        id: msg.id,
        type: msg.type as 'user' | 'bot',
        content: msg.content,
        timestamp: new Date(msg.timestamp),
        sources: msg.sources,
        confidenceScores: msg.confidence_scores,
        responseTime: msg.response_time,
        contextAvailable: msg.context_available,
      }));
      
      setMessages(chatMessages);
      setCurrentConversationId(conversationId);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Create new conversation if none exists
      let conversationId = currentConversationId;
      
      if (!conversationId) {
        const newConv = await apiService.createConversation();
        conversationId = newConv.id;
        setCurrentConversationId(conversationId);
        await loadConversations(); // Refresh conversation list
      }

      // Send to API with conversation ID
      const response = await apiService.sendMessage(message, conversationId);
      
      // Add bot response
      const botMessage: ChatMessage = {
        id: response.id,
        type: 'bot',
        content: response.response,
        timestamp: new Date(response.timestamp),
        sources: response.sources,
        confidenceScores: response.confidence_scores,
        responseTime: response.response_time,
        contextAvailable: response.context_available,
      };

      setMessages(prev => [...prev, botMessage]);

      // Show notification if page is not visible and notifications are enabled
      if (notificationsEnabled && document.hidden) {
        notificationService.showChatResponse();
      }
      
      // Refresh conversations to update message count
      await loadConversations();
    } catch (error: any) {
      console.error('Error sending message:', error);
      
      // Check if it's a rate limit error
      if (error.status === 429 || (error.detail && error.detail.error_code === 'RATE_LIMIT_EXCEEDED')) {
        // Show API key modal for rate limit errors
        setShowAPIKeyModal(true);
        
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          type: 'bot',
          content: 'The default API key has reached its limit. Please provide your own Groq API key to continue using the service.',
          timestamp: new Date(),
          isError: true,
        };
        setMessages(prev => [...prev, errorMessage]);
      } else {
        // Add generic error message
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          type: 'bot',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          timestamp: new Date(),
          isError: true,
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewContext = async (messageId: string) => {
    try {
      const context = await apiService.getContext(messageId);
      
      // Update the message with context
      setMessages(prev => prev.map(msg => 
        msg.id === messageId 
          ? { ...msg, contextChunks: context.chunks }
          : msg
      ));
    } catch (error) {
      console.error('Error loading context:', error);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentConversationId(null);
  };

  const handleNewConversation = async () => {
    try {
      const newConv = await apiService.createConversation();
      setCurrentConversationId(newConv.id);
      setMessages([]);
      await loadConversations();
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
  };

  const handleSwitchConversation = async (conversationId: string) => {
    if (conversationId !== currentConversationId) {
      await loadConversation(conversationId);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    try {
      await apiService.deleteConversation(conversationId);
      
      // If we deleted the current conversation, clear it
      if (conversationId === currentConversationId) {
        setMessages([]);
        setCurrentConversationId(null);
      }
      
      await loadConversations();
    } catch (error) {
      console.error('Error deleting conversation:', error);
    }
  };

  // Search handlers
  const handleSearchResults = (results: SearchResponse) => {
    setSearchResults(results);
    setCurrentView('search');
  };

  const handleBackToChat = () => {
    setCurrentView('chat');
    setSearchResults(null);
  };

  const handleSearchResultClick = (result: any) => {
    // Handle search result click - could add to chat or show details
    console.log('Search result clicked:', result);
  };

  const handleBookmarkMessage = async (message: ChatMessage) => {
    // Simple bookmark handler - just log for now
    console.log('Bookmarking message:', message.content.substring(0, 50) + '...');
    // In the future, this could save to local storage or a simple API
  };

  const handleRateMessage = (messageId: string, rating: 'up' | 'down' | null) => {
    setMessages(prevMessages => 
      prevMessages.map(msg => 
        msg.id === messageId ? { ...msg, rating } : msg
      )
    );
    
    // Store rating in localStorage for persistence
    const ratings = JSON.parse(localStorage.getItem('message-ratings') || '{}');
    if (rating === null) {
      delete ratings[messageId];
    } else {
      ratings[messageId] = rating;
    }
    localStorage.setItem('message-ratings', JSON.stringify(ratings));
    
    console.log(`Message ${messageId} rated as: ${rating || 'neutral'}`);
  };

  if (!isHealthy) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center p-8">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">System Unavailable</h1>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            The Health RAG system is currently initializing or unavailable.
          </p>
          <button
            onClick={checkSystemHealth}
            className="px-4 py-2 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        systemStats={systemStats}
        onClearChat={clearChat}
        messageCount={messages.length}
        conversations={conversations}
        currentConversationId={currentConversationId}
        onNewConversation={handleNewConversation}
        onSwitchConversation={handleSwitchConversation}
        onDeleteConversation={handleDeleteConversation}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200"
              title="Open Chat History & Settings"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="flex items-center space-x-2">
              <Heart className="w-8 h-8 text-primary-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Health RAG Assistant</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">AI-powered health information system</p>
              </div>
            </div>
          </div>

          {/* View Toggle and Theme Toggle */}
          <div className="flex items-center space-x-4">
            <APIKeyStatus 
              sessionId={userSession}
              onKeyRequired={() => setShowAPIKeyModal(true)}
            />
            <ThemeToggle />
            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setCurrentView('chat')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'chat'
                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4 inline mr-2" />
                Chat
              </button>
              <button
                onClick={() => setCurrentView('search')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'search'
                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Search className="w-4 h-4 inline mr-2" />
                Search
              </button>
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === 'dashboard'
                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-4 h-4 inline mr-2" />
                Dashboard
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        {currentView === 'chat' ? (
          <ChatInterface
            messages={messages}
            isLoading={isLoading}
            onSendMessage={handleSendMessage}
            onViewContext={handleViewContext}
            onBookmark={handleBookmarkMessage}
            onRateMessage={handleRateMessage}
          />
        ) : currentView === 'search' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Search Interface */}
            <div className="p-6 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <AdvancedSearchBar
                onSearch={handleSearchResults}
                placeholder="Search through 26,567+ health information chunks..."
              />
            </div>
            
            {/* Search Results */}
            <div className="flex-1 overflow-y-auto p-6 bg-white dark:bg-gray-900">
              <SearchResults
                searchResults={searchResults}
                onResultClick={handleSearchResultClick}
                onNewSearch={() => setSearchResults(null)}
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
            <SimpleDashboard
              userSession={userSession}
            />
          </div>
        )}

        {/* API Key Modal */}
        <APIKeyModal
          isOpen={showAPIKeyModal}
          onClose={() => {
            setShowAPIKeyModal(false);
            setApiKeyError(null);
          }}
          onKeySubmitted={handleAPIKeySubmit}
          isValidating={isValidatingKey}
          error={apiKeyError || undefined}
        />
      </div>
    </div>
    </ThemeProvider>
  );
}

export default App;
