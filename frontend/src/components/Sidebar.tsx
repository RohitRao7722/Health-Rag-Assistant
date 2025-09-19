import React, { useState, useEffect } from 'react';
import { 
  X, 
  MessageSquare, 
  Activity, 
  Database, 
  Info, 
  Trash2, 
  Clock, 
  TrendingUp, 
  Users, 
  Server, 
  Brain, 
  Search,
} from 'lucide-react';
import { SystemStats, SourceInfo, ConversationResponse } from '../types';
import { apiService } from '../services/api';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  systemStats: SystemStats | null;
  onClearChat: () => void;
  messageCount: number;
  conversations: ConversationResponse[];
  currentConversationId: string | null;
  onNewConversation: () => Promise<void>;
  onSwitchConversation: (conversationId: string) => Promise<void>;
  onDeleteConversation: (conversationId: string) => Promise<void>;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  systemStats,
  onClearChat,
  messageCount,
  conversations,
  currentConversationId,
  onNewConversation,
  onSwitchConversation,
  onDeleteConversation,
}) => {
  const [activeTab, setActiveTab] = useState<'conversations' | 'stats' | 'sources' | 'about'>('conversations');
  const [searchQuery, setSearchQuery] = useState('');
  const [sources, setSources] = useState<SourceInfo[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadSources();
    }
  }, [isOpen]);

  const loadSources = async () => {
    try {
      const sourcesData = await apiService.getSources();
      setSources(sourcesData);
    } catch (error) {
      console.error('Failed to load sources:', error);
    }
  };

  const handleClearChat = () => {
    onClearChat();
    onClose();
  };

  // Filter conversations based on search query
  const filteredConversations = conversations.filter(conv => 
    conv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (conv.last_message_preview && conv.last_message_preview.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  const getSourceIcon = (type: string) => {
    switch (type) {
      case 'nih_medlineplus': return '🏥';
      case 'medical_qa': return '💬';
      case 'who_factsheet': return '🌍';
      default: return '📄';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">System Info</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Close Sidebar"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          {[
            { id: 'conversations', label: 'Chats', icon: MessageSquare },
            { id: 'stats', label: 'Stats', icon: Activity },
            { id: 'sources', label: 'Sources', icon: Database },
            { id: 'about', label: 'About', icon: Info },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 text-sm font-medium transition-colors ${
                activeTab === id
                  ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTab === 'conversations' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Conversations</h3>
                <button
                  onClick={onNewConversation}
                  className="px-3 py-1 bg-primary-600 dark:bg-primary-500 text-white text-xs rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors"
                >
                  New Chat
                </button>
              </div>
              
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-lg focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent outline-none"
                />
              </div>
              
              {conversations.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-300 text-sm">No conversations yet</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Start a new chat to begin</p>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-300 text-sm">No conversations found</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">Try a different search term</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredConversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        currentConversationId === conv.id
                          ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-200 dark:border-primary-700'
                          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                      }`}
                      onClick={() => onSwitchConversation(conv.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {conv.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                            {conv.last_message_preview || 'No messages yet'}
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {conv.message_count} messages
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">
                              {new Date(conv.updated_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteConversation(conv.id);
                          }}
                          className="p-1 text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-6">
              {/* Current Session */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Current Session</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                      <span className="text-sm text-gray-600 dark:text-gray-300">Messages</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {formatNumber(messageCount)}
                    </span>
                  </div>
                </div>
              </div>

              {/* System Stats */}
              {systemStats && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">System Statistics</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Database className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">Total Chunks</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatNumber(systemStats.total_chunks)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Brain className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">Model</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {systemStats.model_name}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Server className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">Embedding Dim</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatNumber(systemStats.embedding_dimension)}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Users className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">Active Sessions</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatNumber(systemStats.active_sessions)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Actions</h3>
                <button
                  onClick={handleClearChat}
                  className="w-full flex items-center justify-center space-x-2 p-3 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span className="text-sm font-medium">Clear Chat</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'sources' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Data Sources</h3>
                <p className="text-xs text-gray-600 dark:text-gray-300 mb-4">
                  Information sources used by the AI assistant
                </p>
              </div>
              
              {sources.map((source, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">{getSourceIcon(source.type)}</span>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                        {source.name}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
                        {source.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatNumber(source.chunk_count)} chunks
                        </span>
                        <div className="w-16 h-1 bg-gray-200 dark:bg-gray-600 rounded-full">
                          <div 
                            className="h-full bg-primary-500 dark:bg-primary-400 rounded-full"
                            style={{ 
                              width: `${Math.min(100, (source.chunk_count / 30000) * 100)}%` 
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">About Health RAG</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
                  This AI assistant uses Retrieval-Augmented Generation (RAG) to provide 
                  accurate health information by searching through a comprehensive database 
                  of medical knowledge from trusted sources.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Key Features</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• 26,000+ health information chunks</li>
                  <li>• Real-time semantic search</li>
                  <li>• Source attribution & citations</li>
                  <li>• Context transparency</li>
                  <li>• Evidence-based responses</li>
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Technology Stack</h4>
                <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
                  <li>• React + TypeScript frontend</li>
                  <li>• FastAPI backend</li>
                  <li>• FAISS vector database</li>
                  <li>• Sentence Transformers</li>
                  <li>• Groq LLM integration</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-600">
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-3">
                  <p className="text-xs text-yellow-800 dark:text-yellow-200">
                    <strong>Medical Disclaimer:</strong> This AI provides general health 
                    information for educational purposes only. Always consult healthcare 
                    professionals for medical advice.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
