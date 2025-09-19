import React, { useState } from 'react';
import { User, Bot, Eye, Bookmark, Clock, ChevronDown, ChevronUp, AlertCircle, Copy, Check, ThumbsUp, ThumbsDown, Share2 } from 'lucide-react';
import { ChatMessage } from '../types';
import ContextModal from './ContextModal';
import HealthResponseCard from './HealthResponseCard';
import MarkdownRenderer from './MarkdownRenderer';

interface MessageBubbleProps {
  message: ChatMessage;
  onViewContext: (messageId: string) => void;
  onBookmark?: (message: ChatMessage) => void;
  onRateMessage?: (messageId: string, rating: 'up' | 'down' | null) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onViewContext, onBookmark, onRateMessage }) => {
  const [showSources, setShowSources] = useState(false);
  const [showContextModal, setShowContextModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getSourceTypeIcon = (source: string) => {
    if (source.includes('NIH') || source.includes('medlineplus')) return '🏥';
    if (source.includes('who')) return '🌍';
    if (source.includes('json_by_topic')) return '💬';
    return '📄';
  };

  const getSourceTypeName = (source: string) => {
    if (source.includes('NIH') || source.includes('medlineplus')) return 'NIH MedlinePlus';
    if (source.includes('who')) return 'WHO Factsheet';
    if (source.includes('json_by_topic')) return 'Medical Q&A';
    return 'Health Database';
  };

  const handleViewContext = async () => {
    if (message.contextChunks) {
      setShowContextModal(true);
    } else {
      await onViewContext(message.id);
      setShowContextModal(true);
    }
  };

  const handleCopyResponse = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = message.content;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRating = (rating: 'up' | 'down') => {
    if (onRateMessage) {
      // Toggle rating: if same rating is clicked, remove it; otherwise set new rating
      const newRating = message.rating === rating ? null : rating;
      onRateMessage(message.id, newRating);
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Health RAG Assistant Response',
      text: `Health Information:\n\n${message.content}${message.sources ? `\n\nSources: ${message.sources.length} references` : ''}`,
      url: window.location.href
    };

    try {
      // Try Web Share API first (mobile devices)
      if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return;
      }

      // Fallback: Copy to clipboard and show options
      const shareText = `${shareData.text}\n\nShared from: ${shareData.url}`;
      await navigator.clipboard.writeText(shareText);
      
      // Show share options modal or simple alert
      const shareOptions = [
        `WhatsApp: https://wa.me/?text=${encodeURIComponent(shareText)}`,
        `Twitter: https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}&url=${encodeURIComponent(shareData.url)}`,
        `Email: mailto:?subject=${encodeURIComponent(shareData.title)}&body=${encodeURIComponent(shareText)}`
      ];

      const choice = window.confirm(
        'Response copied to clipboard!\n\nWould you like to open sharing options?\n\n' +
        'Click OK to see sharing links, or Cancel to just use the copied text.'
      );

      if (choice) {
        const shareWindow = window.open('', '_blank', 'width=400,height=300');
        if (shareWindow) {
          shareWindow.document.write(`
            <html>
              <head><title>Share Health Response</title></head>
              <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h3>Share this health information:</h3>
                <div style="margin: 10px 0;">
                  <a href="${shareOptions[0]}" target="_blank" style="display: block; margin: 5px 0; color: #25D366;">📱 Share on WhatsApp</a>
                  <a href="${shareOptions[1]}" target="_blank" style="display: block; margin: 5px 0; color: #1DA1F2;">🐦 Share on Twitter</a>
                  <a href="${shareOptions[2]}" style="display: block; margin: 5px 0; color: #EA4335;">📧 Share via Email</a>
                </div>
                <p style="font-size: 12px; color: #666;">Text has been copied to your clipboard.</p>
              </body>
            </html>
          `);
        }
      }
    } catch (err) {
      console.error('Failed to share:', err);
      // Final fallback: just copy to clipboard
      try {
        await navigator.clipboard.writeText(shareData.text);
        alert('Response copied to clipboard! You can now paste it anywhere.');
      } catch (clipboardErr) {
        console.error('Clipboard access failed:', clipboardErr);
        alert('Sharing not supported on this device/browser.');
      }
    }
  };

  if (message.type === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl">
          <div className="bg-primary-600 dark:bg-primary-500 text-white rounded-lg px-4 py-3">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
          <div className="flex items-center justify-end mt-1 space-x-2">
            <User className="w-3 h-3 text-gray-400 dark:text-gray-500" />
            <span className="text-xs text-gray-500 dark:text-gray-400">{formatTimestamp(message.timestamp)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-start">
        <div className="max-w-xs sm:max-w-md lg:max-w-2xl xl:max-w-3xl">
          {/* Bot message */}
          <div className={`rounded-lg px-4 py-3 ${
            message.isError 
              ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' 
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 shadow-sm'
          }`}>
            {message.isError && (
              <div className="flex items-center space-x-2 mb-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm font-medium text-red-700 dark:text-red-400">Error</span>
              </div>
            )}
            
            <div className="prose prose-sm max-w-none">
              <MarkdownRenderer 
                content={message.content}
                className="text-gray-800 dark:text-gray-200"
              />
            </div>

            {/* Sources section */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => setShowSources(!showSources)}
                  className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
                >
                  <span className="font-medium">
                    📚 {message.sources.length} Source{message.sources.length > 1 ? 's' : ''}
                  </span>
                  {showSources ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>

                {showSources && (
                  <div className="mt-2 space-y-2">
                    {message.sources.map((source, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-2 text-xs bg-gray-50 dark:bg-gray-700 rounded p-2"
                      >
                        <span className="text-base">{getSourceTypeIcon(source)}</span>
                        <div className="flex-1">
                          <div className="font-medium text-gray-700 dark:text-gray-200">
                            {getSourceTypeName(source)}
                          </div>
                          <div className="text-gray-500 dark:text-gray-400 truncate">
                            {source.replace('data/', '').replace(/\\/g, '/')}
                          </div>
                        </div>
                        {message.confidenceScores && message.confidenceScores[index] && (
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {(message.confidenceScores[index] * 100).toFixed(1)}%
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                  <Bot className="w-3 h-3" />
                  <span>{formatTimestamp(message.timestamp)}</span>
                </div>
                
                {message.responseTime && (
                  <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{message.responseTime.toFixed(1)}s</span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-3">
                {message.type === 'bot' && (
                  <button
                    onClick={handleCopyResponse}
                    className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    title="Copy response to clipboard"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-green-500" />
                        <span className="text-green-500">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
                
                {message.type === 'bot' && onRateMessage && (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleRating('up')}
                      className={`p-1 rounded transition-colors ${
                        message.rating === 'up'
                          ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                          : 'text-gray-400 dark:text-gray-500 hover:text-green-600 dark:hover:text-green-400'
                      }`}
                      title="Rate response as helpful"
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => handleRating('down')}
                      className={`p-1 rounded transition-colors ${
                        message.rating === 'down'
                          ? 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
                          : 'text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400'
                      }`}
                      title="Rate response as not helpful"
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
                
                {message.contextAvailable && (
                  <button
                    onClick={handleViewContext}
                    className="flex items-center space-x-1 text-xs text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
                  >
                    <Eye className="w-3 h-3" />
                    <span>View Context</span>
                  </button>
                )}
                
                {message.type === 'bot' && onBookmark && (
                  <button
                    onClick={() => onBookmark(message)}
                    className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    title="Bookmark this response"
                  >
                    <Bookmark className="w-3 h-3" />
                    <span>Save</span>
                  </button>
                )}
                
                {message.type === 'bot' && (
                  <button
                    onClick={handleShare}
                    className="flex items-center space-x-1 text-xs text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    title="Share this response"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>Share</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Context Modal */}
      {showContextModal && (
        <ContextModal
          message={message}
          onClose={() => setShowContextModal(false)}
        />
      )}
    </>
  );
};

export default MessageBubble;
