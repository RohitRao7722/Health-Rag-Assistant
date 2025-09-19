import React, { useState, useEffect } from 'react';
import { 
  User, 
  Activity, 
  BookOpen, 
  TrendingUp, 
  Heart, 
  MessageSquare,
  Calendar,
  BarChart3,
  Clock,
  AlertCircle
} from 'lucide-react';
import { 
  ConversationResponse, 
  SystemStats 
} from '../types';
import { apiService } from '../services/api';

interface SimpleDashboardProps {
  userSession: string;
}

const SimpleDashboard: React.FC<SimpleDashboardProps> = ({ userSession }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [userSession]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load only the APIs that we know work
      const convs = await apiService.getConversations(50);
      setConversations(convs);
      
      // Try to load stats, but don't fail if it doesn't work
      try {
        const stats = await apiService.getStats();
        setSystemStats(stats);
      } catch (statsError) {
        console.log('Stats API not available, using defaults');
        // Use default stats if API fails
        setSystemStats({
          total_chunks: 26567,
          model_name: 'all-MiniLM-L6-v2',
          embedding_dimension: 384,
          active_sessions: 1,
          total_queries: 0
        });
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your health dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Dashboard</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadDashboardData}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Calculate basic statistics
  const totalMessages = conversations.reduce((sum, conv) => sum + conv.message_count, 0);
  const avgMessagesPerConv = conversations.length > 0 ? (totalMessages / conversations.length).toFixed(1) : '0';
  const recentConversations = conversations.slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Dashboard Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <Heart className="w-8 h-8 text-primary-600 mr-3" />
              Health Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Your health conversation overview and system statistics
            </p>
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-2 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full inline-block">
              📊 Simplified Dashboard - Core functionality active
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back,</p>
            <p className="font-semibold text-gray-900 dark:text-white">Health Explorer</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Conversations</p>
              <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">{conversations.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
              <BookOpen className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">Total Messages</p>
              <p className="text-2xl font-bold text-green-900 dark:text-green-100">{totalMessages}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 dark:bg-purple-800 rounded-lg">
              <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Avg Messages</p>
              <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">{avgMessagesPerConv}</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 dark:bg-orange-800 rounded-lg">
              <Activity className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Health Chunks</p>
              <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">
                {systemStats?.total_chunks?.toLocaleString() || '26,567'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Conversations and System Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Recent Conversations
          </h3>
          {recentConversations.length > 0 ? (
            <div className="space-y-4">
              {recentConversations.map((conversation) => (
                <div key={conversation.id} className="flex items-start justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                      {conversation.title}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {conversation.message_count} messages
                    </p>
                    {conversation.last_message_preview && (
                      <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 truncate">
                        {conversation.last_message_preview.substring(0, 60)}...
                      </p>
                    )}
                  </div>
                  <div className="text-right ml-4">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(conversation.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No conversations yet. Start chatting to see your history!
            </p>
          )}
        </div>

        {/* System Statistics */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            System Statistics
          </h3>
          {systemStats ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Total Health Chunks</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {systemStats.total_chunks?.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Vector Dimensions</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {systemStats.embedding_dimension}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Model</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {systemStats.model_name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">LLM Provider</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  Groq (llama-3.1-8b-instant)
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-300">Database</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  SQLite + FAISS
                </span>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Loading system statistics...
            </p>
          )}
        </div>
      </div>

      {/* Health Tips */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border border-primary-200 dark:border-primary-700 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-primary-900 dark:text-primary-100 mb-4 flex items-center">
          <Heart className="w-5 h-5 mr-2" />
          Health Tips
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-lg p-4">
            <h4 className="font-medium text-primary-800 dark:text-primary-200 mb-2">💬 Ask Questions</h4>
            <p className="text-sm text-primary-700 dark:text-primary-300">
              Get answers from 26,567+ trusted health sources including NIH and WHO.
            </p>
          </div>
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-lg p-4">
            <h4 className="font-medium text-primary-800 dark:text-primary-200 mb-2">🔍 Search & Explore</h4>
            <p className="text-sm text-primary-700 dark:text-primary-300">
              Use the search feature to find specific health information quickly.
            </p>
          </div>
          <div className="bg-white/70 dark:bg-gray-800/70 rounded-lg p-4">
            <h4 className="font-medium text-primary-800 dark:text-primary-200 mb-2">⚠️ Medical Disclaimer</h4>
            <p className="text-sm text-primary-700 dark:text-primary-300">
              Always consult healthcare professionals for medical advice and diagnosis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDashboard;
