import React from 'react';
import { X, FileText, Target, Hash } from 'lucide-react';
import { ChatMessage } from '../types';

interface ContextModalProps {
  message: ChatMessage;
  onClose: () => void;
}

const ContextModal: React.FC<ContextModalProps> = ({ message, onClose }) => {
  const getSourceTypeIcon = (sourceType: string) => {
    switch (sourceType.toLowerCase()) {
      case 'nih medlineplus':
      case 'nih_medlineplus':
        return '🏥';
      case 'who factsheet':
      case 'who_factsheet':
        return '🌍';
      case 'medical q&a':
      case 'medical_qa':
        return '💬';
      default:
        return '📄';
    }
  };

  const getSourceTypeColor = (sourceType: string) => {
    switch (sourceType.toLowerCase()) {
      case 'nih medlineplus':
      case 'nih_medlineplus':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'who factsheet':
      case 'who_factsheet':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'medical q&a':
      case 'medical_qa':
        return 'bg-purple-50 border-purple-200 text-purple-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Source Context</h2>
            <p className="text-sm text-gray-600 mt-1">
              Text chunks used to generate this response
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {!message.contextChunks || message.contextChunks.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No context chunks available for this response.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {message.contextChunks.map((chunk, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg overflow-hidden"
                >
                  {/* Chunk Header */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getSourceTypeColor(chunk.source_type)}`}>
                          <span className="mr-1">{getSourceTypeIcon(chunk.source_type)}</span>
                          {chunk.source_type.replace('_', ' ').toUpperCase()}
                        </div>
                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                          <Target className="w-4 h-4" />
                          <span>Rank #{chunk.rank}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-sm text-gray-600">
                          <span className="font-medium">Confidence:</span>
                          <span className={`font-mono ${
                            chunk.confidence > 0.8 ? 'text-green-600' :
                            chunk.confidence > 0.6 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {(chunk.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-gray-500">
                        <Hash className="w-3 h-3" />
                        <span className="font-mono">{chunk.chunk_id}</span>
                      </div>
                    </div>
                    
                    <div className="mt-2 text-sm text-gray-600">
                      <span className="font-medium">Source:</span> {chunk.source}
                    </div>
                  </div>

                  {/* Chunk Content */}
                  <div className="p-4">
                    <div className="prose prose-sm max-w-none">
                      <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-500">
                        <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                          {chunk.content}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {message.contextChunks?.length || 0} context chunk{(message.contextChunks?.length || 0) !== 1 ? 's' : ''} retrieved
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContextModal;
