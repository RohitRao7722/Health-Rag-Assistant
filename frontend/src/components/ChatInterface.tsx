import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bold, Italic, List, Paperclip, X, FileText, Image } from 'lucide-react';
import { ChatMessage } from '../types';
import MessageBubble from './MessageBubble';
import { useToast, ToastContainer } from './Toast';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onViewContext: (messageId: string) => void;
  onBookmark?: (message: ChatMessage) => void;
  onRateMessage?: (messageId: string, rating: 'up' | 'down' | null) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  isLoading,
  onSendMessage,
  onViewContext,
  onBookmark,
  onRateMessage,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toasts, closeToast, success, error, warning } = useToast();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [inputMessage]);

  // Load draft on component mount
  useEffect(() => {
    const savedDraft = localStorage.getItem('health-chat-draft');
    if (savedDraft && savedDraft.trim()) {
      setInputMessage(savedDraft);
      setDraftSaved(true);
    }
  }, []);

  // Auto-save draft with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputMessage.trim()) {
        localStorage.setItem('health-chat-draft', inputMessage);
        setDraftSaved(true);
        // Hide draft saved indicator after 2 seconds
        const hideTimeoutId = setTimeout(() => setDraftSaved(false), 2000);
        // Store timeout ID for cleanup
        return () => clearTimeout(hideTimeoutId);
      } else {
        localStorage.removeItem('health-chat-draft');
        setDraftSaved(false);
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timeoutId);
  }, [inputMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((inputMessage.trim() || uploadedFiles.length > 0) && !isLoading) {
      let messageContent = inputMessage.trim();
      
      // Add file information to message if files are uploaded
      if (uploadedFiles.length > 0) {
        const fileInfo = uploadedFiles.map(file => 
          `📎 **${file.name}** (${(file.size / 1024).toFixed(1)} KB)`
        ).join('\n');
        messageContent = messageContent ? `${messageContent}\n\n${fileInfo}` : fileInfo;
      }
      
      onSendMessage(messageContent);
      setInputMessage('');
      setUploadedFiles([]);
      // Clear draft when message is sent
      localStorage.removeItem('health-chat-draft');
      setDraftSaved(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      // Allow images, PDFs, and text files up to 10MB
      const validTypes = ['image/', 'application/pdf', 'text/', 'application/msword', 'application/vnd.openxmlformats-officedocument'];
      const isValidType = validTypes.some(type => file.type.startsWith(type));
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      
      if (!isValidType) {
        error('Invalid File Type', `"${file.name}" is not a supported format. Please upload images, PDFs, or text documents.`);
        return false;
      }
      if (!isValidSize) {
        error('File Too Large', `"${file.name}" is too large. Please upload files smaller than 10MB.`);
        return false;
      }
      return true;
    });
    
    setUploadedFiles(prev => [...prev, ...validFiles]);
    
    // Show success message for uploaded files
    if (validFiles.length > 0) {
      success('Files Uploaded', `${validFiles.length} file${validFiles.length > 1 ? 's' : ''} uploaded successfully`);
    }
    
    // Clear the input so the same file can be uploaded again
    if (e.target) e.target.value = '';
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return <Image className="w-4 h-4" />;
    return <FileText className="w-4 h-4" />;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const insertFormatting = (prefix: string, suffix: string = '', placeholder: string = 'text') => {
    if (!inputRef.current) return;
    
    const textarea = inputRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = inputMessage.substring(start, end);
    const textToInsert = selectedText || placeholder;
    
    const newText = 
      inputMessage.substring(0, start) + 
      prefix + textToInsert + suffix + 
      inputMessage.substring(end);
    
    setInputMessage(newText);
    
    // Set cursor position after formatting
    setTimeout(() => {
      if (selectedText) {
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
      } else {
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + placeholder.length);
      }
      textarea.focus();
    }, 0);
  };

  const formatBold = () => insertFormatting('**', '**', 'bold text');
  const formatItalic = () => insertFormatting('*', '*', 'italic text');
  const formatBulletPoint = () => {
    const textarea = inputRef.current;
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const lineStart = inputMessage.lastIndexOf('\n', start - 1) + 1;
    const currentLine = inputMessage.substring(lineStart, inputMessage.indexOf('\n', start) !== -1 ? inputMessage.indexOf('\n', start) : inputMessage.length);
    
    if (currentLine.trim().startsWith('• ')) {
      // Remove bullet point
      const newText = inputMessage.substring(0, lineStart) + currentLine.replace(/^(\s*)• /, '$1') + inputMessage.substring(lineStart + currentLine.length);
      setInputMessage(newText);
    } else {
      // Add bullet point
      const indent = currentLine.match(/^\s*/)?.[0] || '';
      const newText = inputMessage.substring(0, lineStart) + indent + '• ' + currentLine.trim() + inputMessage.substring(lineStart + currentLine.length);
      setInputMessage(newText);
    }
  };

  const suggestedQuestions = [
    "What are the symptoms of diabetes?",
    "How can I prevent heart disease?",
    "What foods are good for lowering cholesterol?",
    "What are the side effects of common blood pressure medications?",
    "How is depression diagnosed and treated?",
  ];

  return (
    <>
      <ToastContainer toasts={toasts} onClose={closeToast} />
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          // Welcome screen
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                Welcome to Health RAG Assistant
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
                Ask me any health-related questions. I can help with symptoms, treatments, 
                prevention strategies, and general health information.
              </p>
              
              <div className="grid gap-3 mb-8">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                  Try asking about:
                </h3>
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => onSendMessage(question)}
                    className="text-left p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-gray-900 dark:text-white"
                    disabled={isLoading}
                  >
                    <span className="text-primary-600">💬</span> {question}
                  </button>
                ))}
              </div>
              
              <div className="text-sm text-gray-500 dark:text-gray-300 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-4">
                <strong>⚠️ Medical Disclaimer:</strong> This AI assistant provides general health information 
                for educational purposes only. Always consult with healthcare professionals for medical advice, 
                diagnosis, or treatment.
              </div>
            </div>
          </div>
        ) : (
          // Chat messages
          <>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onViewContext={onViewContext}
                onBookmark={onBookmark}
                onRateMessage={onRateMessage}
              />
            ))}
            
            {/* Loading indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 max-w-xs">
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin text-primary-600 dark:text-primary-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
        {/* Formatting Toolbar */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Format:</span>
            <button
              type="button"
              onClick={formatBold}
              className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Bold (**text**)"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={formatItalic}
              className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Italic (*text*)"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={formatBulletPoint}
              className="p-1.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Bullet point (• text)"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1 px-2 py-1.5 text-xs text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Upload files (images, PDFs, documents)"
            >
              <Paperclip className="w-4 h-4" />
              <span>Attach</span>
            </button>
            <div className="text-xs text-gray-400 dark:text-gray-500">
              Tip: Select text first, then format
            </div>
          </div>
        </div>

        {/* File Upload Input (Hidden) */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt,.doc,.docx"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Uploaded Files Display */}
        {uploadedFiles.length > 0 && (
          <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-xs text-gray-600 dark:text-gray-300 font-medium mb-2">
              Attached Files ({uploadedFiles.length}):
            </div>
            <div className="space-y-2">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-white dark:bg-gray-600 rounded border">
                  <div className="flex items-center space-x-2">
                    {getFileIcon(file)}
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-48">
                        {file.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {(file.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a health question..."
              className="w-full resize-none border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-lg px-4 py-3 pr-12 focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent outline-none"
              rows={1}
              maxLength={1000}
              disabled={isLoading}
            />
            <div className="absolute bottom-2 right-2 flex items-center space-x-2">
              {draftSaved && (
                <span className="text-xs text-green-500 dark:text-green-400 flex items-center space-x-1">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Draft saved</span>
                </span>
              )}
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {inputMessage.length}/1000
              </span>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={!inputMessage.trim() || isLoading}
            className="px-6 py-3 bg-primary-600 dark:bg-primary-500 text-white rounded-lg hover:bg-primary-700 dark:hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{isLoading ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
        
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400 text-center">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
    </>
  );
};

export default ChatInterface;
