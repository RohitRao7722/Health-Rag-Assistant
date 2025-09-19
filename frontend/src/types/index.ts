// API Response Types
export interface ChatResponse {
  id: string;
  message: string;
  response: string;
  sources: string[];
  confidence_scores: number[];
  response_time: number;
  timestamp: string;
  session_id: string;
  context_available: boolean;
}

export interface ContextChunk {
  rank: number;
  source: string;
  source_type: string;
  chunk_id: string;
  confidence: number;
  content: string;
}

export interface ContextResponse {
  response_id: string;
  chunks: ContextChunk[];
}

export interface HealthStatus {
  status: string;
  rag_initialized: boolean;
  vector_store_size: number;
  model_name: string;
}

export interface SystemStats {
  total_chunks: number;
  model_name: string;
  embedding_dimension: number;
  active_sessions: number;
  total_queries: number;
}

export interface SourceInfo {
  name: string;
  type: string;
  description: string;
  chunk_count: number;
}

// Frontend Types
export interface ChatMessage {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  sources?: string[];
  confidenceScores?: number[];
  responseTime?: number;
  contextAvailable?: boolean;
  contextChunks?: ContextChunk[];
  isError?: boolean;
  rating?: 'up' | 'down' | null;
}

export interface ChatRequest {
  message: string;
  session_id?: string;
  include_context?: boolean;
}

export interface ContextRequest {
  response_id: string;
}

// Conversation Management Types
export interface ConversationCreate {
  title?: string;
}

export interface ConversationResponse {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message_preview?: string;
}

export interface MessageResponse {
  id: string;
  conversation_id: string;
  type: string;
  content: string;
  timestamp: string;
  sources?: string[];
  confidence_scores?: number[];
  response_time?: number;
  context_available: boolean;
  extra_data?: any;
}

// Advanced Search Types
export interface SearchRequest {
  query: string;
  category?: string;
  limit?: number;
  user_session?: string;
}

export interface SearchResult {
  chunk_id: string;
  content: string;
  source: string;
  confidence_score: number;
  category?: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total_results: number;
  search_time: number;
  suggestions: string[];
}

export interface CategoryResponse {
  id: string;
  name: string;
  description?: string;
  parent_category?: string;
  keywords: string[];
  chunk_count: number;
}

export interface SearchHistoryResponse {
  id: string;
  query_text: string;
  timestamp: string;
  result_count: number;
  category?: string;
}

export interface PopularSearchResponse {
  query_text: string;
  search_count: number;
  avg_results: number;
}

// Health Dashboard Types
export interface UserProfile {
  id: string;
  user_session: string;
  display_name?: string;
  age_range?: string;
  gender?: string;
  health_interests: string[];
  chronic_conditions: string[];
  health_goals: string[];
  created_at: string;
  updated_at: string;
}

export interface UserProfileUpdate {
  display_name?: string;
  age_range?: string;
  gender?: string;
  health_interests?: string[];
  chronic_conditions?: string[];
  health_goals?: string[];
}

export interface HealthAnalytics {
  conversation_count: number;
  message_count: number;
  topic_discussions: Array<{category: string; count: number}>;
  recent_discussions: Array<{
    id: string;
    topic_category: string;
    keywords: string[];
    summary?: string;
    sentiment?: string;
    urgency?: string;
    timestamp: string;
  }>;
  bookmark_count: number;
  most_discussed_topics: Array<{category: string; count: number}>;
}

export interface BookmarkRequest {
  message_id: string;
  conversation_id: string;
  response_content: string;
  response_sources?: string[];
  bookmark_note?: string;
  topic_tags?: string[];
}

export interface BookmarkResponse {
  id: string;
  message_id: string;
  conversation_id: string;
  content: string;
  sources: string[];
  note?: string;
  tags: string[];
  created_at: string;
}

export interface HealthInsight {
  id: string;
  type: string;
  title: string;
  description: string;
  related_topics: string[];
  confidence_score?: number;
  priority: string;
  is_read: boolean;
  created_at: string;
}
