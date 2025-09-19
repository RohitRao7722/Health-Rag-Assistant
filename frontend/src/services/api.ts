import axios from 'axios';
import {
  ChatRequest,
  ChatResponse,
  ContextRequest,
  ContextResponse,
  HealthStatus,
  SystemStats,
  SourceInfo,
  ConversationCreate,
  ConversationResponse,
  MessageResponse,
  SearchRequest,
  SearchResponse,
  CategoryResponse,
  SearchHistoryResponse,
  PopularSearchResponse,
  UserProfile,
  UserProfileUpdate,
  HealthAnalytics,
  BookmarkRequest,
  BookmarkResponse,
  HealthInsight,
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for health queries
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    
    if (error.response?.status === 503) {
      throw new Error('Health RAG system is currently unavailable. Please try again later.');
    }
    
    if (error.response?.status >= 500) {
      throw new Error('Server error occurred. Please try again.');
    }
    
    if (error.response?.status === 404) {
      throw new Error('Requested resource not found.');
    }
    
    throw error;
  }
);

export const apiService = {
  // Health check
  async checkHealth(): Promise<HealthStatus> {
    const response = await api.get<HealthStatus>('/health');
    return response.data;
  },

  // Send chat message
  async sendMessage(message: string, sessionId?: string): Promise<ChatResponse> {
    const request: ChatRequest = {
      message,
      session_id: sessionId,
      include_context: false,
    };
    
    const response = await api.post<ChatResponse>('/api/chat', request);
    return response.data;
  },

  // Get context for a response
  async getContext(responseId: string): Promise<ContextResponse> {
    const request: ContextRequest = {
      response_id: responseId,
    };
    
    const response = await api.post<ContextResponse>('/api/context', request);
    return response.data;
  },

  // Get system statistics
  async getStats(): Promise<SystemStats> {
    const response = await api.get<SystemStats>('/api/stats');
    return response.data;
  },

  // Get available sources
  async getSources(): Promise<SourceInfo[]> {
    const response = await api.get<SourceInfo[]>('/api/sources');
    return response.data;
  },

  // Test connection
  async testConnection(): Promise<boolean> {
    try {
      await api.get('/');
      return true;
    } catch (error) {
      return false;
    }
  },

  // Conversation Management
  async createConversation(title?: string): Promise<ConversationResponse> {
    const request: ConversationCreate = { title };
    const response = await api.post<ConversationResponse>('/api/conversations', request);
    return response.data;
  },

  async getConversations(limit: number = 50): Promise<ConversationResponse[]> {
    const response = await api.get<ConversationResponse[]>(`/api/conversations?limit=${limit}`);
    return response.data;
  },

  async getConversationMessages(conversationId: string): Promise<MessageResponse[]> {
    const response = await api.get<MessageResponse[]>(`/api/conversations/${conversationId}/messages`);
    return response.data;
  },

  async deleteConversation(conversationId: string): Promise<void> {
    await api.delete(`/api/conversations/${conversationId}`);
  },

  async updateConversationTitle(conversationId: string, title: string): Promise<void> {
    const request: ConversationCreate = { title };
    await api.put(`/api/conversations/${conversationId}/title`, request);
  },

  // Advanced Search Methods
  async advancedSearch(searchRequest: SearchRequest): Promise<SearchResponse> {
    const response = await api.post<SearchResponse>('/api/search', searchRequest);
    return response.data;
  },

  async getAutocomplete(query: string, limit: number = 5): Promise<string[]> {
    const response = await api.get<string[]>(`/api/search/autocomplete?q=${encodeURIComponent(query)}&limit=${limit}`);
    return response.data;
  },

  async getSearchHistory(userSession?: string, limit: number = 20): Promise<SearchHistoryResponse[]> {
    const params = new URLSearchParams();
    if (userSession) params.append('user_session', userSession);
    params.append('limit', limit.toString());
    
    const response = await api.get<SearchHistoryResponse[]>(`/api/search/history?${params.toString()}`);
    return response.data;
  },

  async getPopularSearches(limit: number = 10): Promise<PopularSearchResponse[]> {
    const response = await api.get<PopularSearchResponse[]>(`/api/search/popular?limit=${limit}`);
    return response.data;
  },

  async getCategories(parentOnly: boolean = false): Promise<CategoryResponse[]> {
    const response = await api.get<CategoryResponse[]>(`/api/categories?parent_only=${parentOnly}`);
    return response.data;
  },

  // Health Dashboard Methods
  async getUserProfile(userSession: string): Promise<UserProfile> {
    const response = await api.get<UserProfile>(`/api/dashboard/profile/${userSession}`);
    return response.data;
  },

  async updateUserProfile(userSession: string, profileUpdate: UserProfileUpdate): Promise<UserProfile> {
    const response = await api.put<UserProfile>(`/api/dashboard/profile/${userSession}`, profileUpdate);
    return response.data;
  },

  async getHealthAnalytics(userSession: string): Promise<HealthAnalytics> {
    const response = await api.get<HealthAnalytics>(`/api/dashboard/analytics/${userSession}`);
    return response.data;
  },

  async bookmarkResponse(userSession: string, bookmarkRequest: BookmarkRequest): Promise<{id: string; message: string}> {
    const response = await api.post(`/api/dashboard/bookmark?user_session=${userSession}`, bookmarkRequest);
    return response.data;
  },

  async getUserBookmarks(userSession: string, limit: number = 50): Promise<BookmarkResponse[]> {
    const response = await api.get<BookmarkResponse[]>(`/api/dashboard/bookmarks/${userSession}?limit=${limit}`);
    return response.data;
  },

  async getHealthInsights(userSession: string, unreadOnly: boolean = false): Promise<HealthInsight[]> {
    const response = await api.get<HealthInsight[]>(`/api/dashboard/insights/${userSession}?unread_only=${unreadOnly}`);
    return response.data;
  },

  async createHealthInsight(
    userSession: string,
    insightType: string,
    title: string,
    description: string,
    relatedTopics?: string[],
    confidenceScore?: number,
    priority: string = 'medium'
  ): Promise<{id: string; message: string}> {
    const response = await api.post('/api/dashboard/insights', {
      user_session: userSession,
      insight_type: insightType,
      title,
      description,
      related_topics: relatedTopics,
      confidence_score: confidenceScore,
      priority
    });
    return response.data;
  },
};
