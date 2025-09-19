import React from 'react';
import { TrendingUp, Clock, Target, AlertCircle } from 'lucide-react';

interface ResponseSummaryProps {
  content: string;
  responseTime?: number;
  confidenceScore?: number;
}

const ResponseSummary: React.FC<ResponseSummaryProps> = ({ 
  content, 
  responseTime, 
  confidenceScore 
}) => {
  // Extract key points from the response
  const extractKeyPoints = (text: string): string[] => {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
    return sentences.slice(0, 3).map(s => s.trim());
  };

  // Determine response urgency based on content
  const getUrgencyLevel = (text: string): 'low' | 'medium' | 'high' => {
    const urgentKeywords = ['emergency', 'immediately', 'urgent', 'severe', 'critical'];
    const mediumKeywords = ['should see', 'consult', 'medical attention', 'doctor'];
    
    const lowerText = text.toLowerCase();
    
    if (urgentKeywords.some(keyword => lowerText.includes(keyword))) {
      return 'high';
    }
    if (mediumKeywords.some(keyword => lowerText.includes(keyword))) {
      return 'medium';
    }
    return 'low';
  };

  const keyPoints = extractKeyPoints(content);
  const urgency = getUrgencyLevel(content);
  
  const urgencyConfig = {
    low: {
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-50 dark:bg-green-900/20',
      border: 'border-green-200 dark:border-green-800',
      label: 'General Information'
    },
    medium: {
      color: 'text-yellow-600 dark:text-yellow-400',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      label: 'Medical Consultation Recommended'
    },
    high: {
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      label: 'Urgent Medical Attention'
    }
  };

  const config = urgencyConfig[urgency];

  return (
    <div className={`${config.bg} ${config.border} border rounded-lg p-4 mb-4`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <TrendingUp className={`w-4 h-4 ${config.color}`} />
          <span className={`text-sm font-medium ${config.color}`}>
            Response Summary
          </span>
        </div>
        
        <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
          {responseTime && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{responseTime.toFixed(1)}s</span>
            </div>
          )}
          {confidenceScore && (
            <div className="flex items-center space-x-1">
              <Target className="w-3 h-3" />
              <span>{confidenceScore}% confidence</span>
            </div>
          )}
        </div>
      </div>

      {/* Urgency indicator */}
      <div className={`flex items-center space-x-2 mb-3 p-2 ${config.bg} rounded`}>
        <AlertCircle className={`w-4 h-4 ${config.color}`} />
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      </div>

      {/* Key points */}
      {keyPoints.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Key Points:
          </h4>
          <ul className="space-y-1">
            {keyPoints.map((point, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 bg-primary-500 rounded-full mt-2 flex-shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ResponseSummary;
