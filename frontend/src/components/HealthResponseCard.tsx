import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Shield, BookOpen, AlertTriangle } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';
import { ChatMessage } from '../types';

interface HealthResponseCardProps {
  message: ChatMessage;
  children?: React.ReactNode; // For action buttons
}

const HealthResponseCard: React.FC<HealthResponseCardProps> = ({ message, children }) => {
  const [showSources, setShowSources] = useState(false);
  
  // Extract key sections from the response
  const extractSections = (content: string) => {
    const sections = {
      summary: '',
      details: content,
      warnings: [] as string[],
      recommendations: [] as string[]
    };
    
    // Look for warning indicators
    const warningKeywords = ['seek medical attention', 'emergency', 'immediately', 'urgent', 'serious'];
    const lines = content.split('\n');
    
    lines.forEach(line => {
      const lowerLine = line.toLowerCase();
      if (warningKeywords.some(keyword => lowerLine.includes(keyword))) {
        sections.warnings.push(line.trim());
      }
    });
    
    return sections;
  };
  
  const sections = extractSections(message.content);
  const hasWarnings = sections.warnings.length > 0;
  const responseTime = message.responseTime || 0;
  const confidenceScore = message.confidenceScores ? 
    Math.round((message.confidenceScores.reduce((a, b) => a + b, 0) / message.confidenceScores.length) * 100) : 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header with metadata */}
      <div className="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Health Information</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">AI-powered medical guidance</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            {confidenceScore > 0 && (
              <div className="flex items-center space-x-1">
                <Shield className="w-4 h-4" />
                <span>{confidenceScore}% confidence</span>
              </div>
            )}
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{responseTime.toFixed(1)}s</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Warning banner if present */}
      {hasWarnings && (
        <div className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 px-6 py-3">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-red-800 dark:text-red-200 mb-1">Important Medical Notice</h4>
              <div className="text-sm text-red-700 dark:text-red-300 space-y-1">
                {sections.warnings.map((warning, index) => (
                  <p key={index}>{warning}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Main content */}
      <div className="px-6 py-6">
        <MarkdownRenderer 
          content={message.content}
          className="text-gray-700 dark:text-gray-300"
        />
      </div>
      
      {/* Sources section */}
      {message.sources && message.sources.length > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setShowSources(!showSources)}
            className="w-full px-6 py-3 text-left flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <BookOpen className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Sources ({message.sources.length})
              </span>
            </div>
            {showSources ? (
              <ChevronUp className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )}
          </button>
          
          {showSources && (
            <div className="px-6 pb-4 space-y-2">
              {message.sources.map((source, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="w-6 h-6 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 dark:text-gray-300 break-words">
                      {source}
                    </p>
                    {message.confidenceScores && message.confidenceScores[index] && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Relevance: {Math.round(message.confidenceScores[index] * 100)}%
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* Action buttons */}
      {children && (
        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-800/50">
          {children}
        </div>
      )}
      
      {/* Medical disclaimer */}
      <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-3 bg-yellow-50 dark:bg-yellow-900/20">
        <p className="text-xs text-yellow-800 dark:text-yellow-200 flex items-start space-x-2">
          <AlertTriangle className="w-3 h-3 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Medical Disclaimer:</strong> This information is for educational purposes only. 
            Always consult healthcare professionals for medical advice, diagnosis, or treatment.
          </span>
        </p>
      </div>
    </div>
  );
};

export default HealthResponseCard;
