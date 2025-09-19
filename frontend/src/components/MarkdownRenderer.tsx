import React from 'react';
import { CheckCircle, AlertTriangle, Info, Heart, Stethoscope, Pill, Activity } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  // Parse and render structured health content
  const renderStructuredContent = (text: string) => {
    // Split content into sections
    const sections = text.split('\n\n').filter(section => section.trim());
    
    return sections.map((section, index) => {
      const trimmedSection = section.trim();
      
      // Headers (## or ###)
      if (trimmedSection.startsWith('###')) {
        return (
          <h3 key={index} className="text-lg font-semibold text-gray-900 dark:text-white mt-6 mb-3 flex items-center">
            <Stethoscope className="w-5 h-5 mr-2 text-primary-600 dark:text-primary-400" />
            {trimmedSection.replace('###', '').trim()}
          </h3>
        );
      }
      
      if (trimmedSection.startsWith('##')) {
        return (
          <h2 key={index} className="text-xl font-bold text-gray-900 dark:text-white mt-6 mb-4 flex items-center">
            <Heart className="w-6 h-6 mr-2 text-red-500" />
            {trimmedSection.replace('##', '').trim()}
          </h2>
        );
      }
      
      // Numbered lists (1. 2. 3.)
      if (/^\d+\./.test(trimmedSection)) {
        const items = trimmedSection.split('\n').filter(line => /^\d+\./.test(line.trim()));
        return (
          <ol key={index} className="list-none space-y-3 my-4">
            {items.map((item, itemIndex) => {
              const cleanItem = item.replace(/^\d+\.\s*/, '').trim();
              const isImportant = cleanItem.toLowerCase().includes('seek medical') || 
                                cleanItem.toLowerCase().includes('emergency') ||
                                cleanItem.toLowerCase().includes('immediately');
              
              return (
                <li key={itemIndex} className={`flex items-start p-3 rounded-lg ${
                  isImportant 
                    ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' 
                    : 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800'
                }`}>
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 ${
                    isImportant 
                      ? 'bg-red-500 text-white' 
                      : 'bg-primary-500 text-white'
                  }`}>
                    {itemIndex + 1}
                  </div>
                  <div className="flex-1">
                    {renderInlineFormatting(cleanItem)}
                    {isImportant && (
                      <div className="flex items-center mt-2 text-red-600 dark:text-red-400">
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        <span className="text-xs font-medium">Important</span>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        );
      }
      
      // Bullet points (• or -)
      if (trimmedSection.includes('•') || /^[-*]\s/.test(trimmedSection)) {
        const items = trimmedSection.split('\n').filter(line => 
          line.trim().startsWith('•') || /^[-*]\s/.test(line.trim())
        );
        
        return (
          <ul key={index} className="space-y-2 my-4">
            {items.map((item, itemIndex) => {
              const cleanItem = item.replace(/^[•\-*]\s*/, '').trim();
              const category = getHealthCategory(cleanItem);
              
              return (
                <li key={itemIndex} className="flex items-start">
                  <div className="flex-shrink-0 mr-3 mt-1">
                    {category.icon}
                  </div>
                  <div className="flex-1">
                    {renderInlineFormatting(cleanItem)}
                  </div>
                </li>
              );
            })}
          </ul>
        );
      }
      
      // Regular paragraphs
      return (
        <div key={index} className="my-4">
          {renderInlineFormatting(trimmedSection)}
        </div>
      );
    });
  };
  
  // Render inline formatting (bold, italic, etc.)
  const renderInlineFormatting = (text: string) => {
    // Split by formatting markers while preserving them
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    
    return (
      <span className="text-gray-700 dark:text-gray-300 leading-relaxed">
        {parts.map((part, index) => {
          // Bold text
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={index} className="font-semibold text-gray-900 dark:text-white">
                {part.slice(2, -2)}
              </strong>
            );
          }
          
          // Italic text
          if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
            return (
              <em key={index} className="italic text-gray-800 dark:text-gray-200">
                {part.slice(1, -1)}
              </em>
            );
          }
          
          // Code/medical terms
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code key={index} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-primary-600 dark:text-primary-400 rounded text-sm font-mono">
                {part.slice(1, -1)}
              </code>
            );
          }
          
          return part;
        })}
      </span>
    );
  };
  
  // Get appropriate icon and styling for health content
  const getHealthCategory = (text: string) => {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('symptom') || lowerText.includes('pain') || lowerText.includes('ache')) {
      return {
        icon: <Activity className="w-4 h-4 text-orange-500" />,
        color: 'orange'
      };
    }
    
    if (lowerText.includes('treatment') || lowerText.includes('medication') || lowerText.includes('drug')) {
      return {
        icon: <Pill className="w-4 h-4 text-green-500" />,
        color: 'green'
      };
    }
    
    if (lowerText.includes('prevention') || lowerText.includes('avoid') || lowerText.includes('healthy')) {
      return {
        icon: <CheckCircle className="w-4 h-4 text-blue-500" />,
        color: 'blue'
      };
    }
    
    if (lowerText.includes('warning') || lowerText.includes('danger') || lowerText.includes('risk')) {
      return {
        icon: <AlertTriangle className="w-4 h-4 text-red-500" />,
        color: 'red'
      };
    }
    
    return {
      icon: <Info className="w-4 h-4 text-gray-500" />,
      color: 'gray'
    };
  };
  
  return (
    <div className={`prose prose-sm max-w-none ${className}`}>
      {renderStructuredContent(content)}
    </div>
  );
};

export default MarkdownRenderer;
