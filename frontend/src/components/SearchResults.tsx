import React from 'react';
import { Clock, FileText, Star, ArrowRight, Search } from 'lucide-react';
import { SearchResponse } from '../types';

interface SearchResultsProps {
  searchResults: SearchResponse | null;
  onResultClick?: (result: any) => void;
  onNewSearch?: () => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  searchResults,
  onResultClick,
  onNewSearch
}) => {
  if (!searchResults) {
    return (
      <div className="text-center py-12">
        <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Search Health Information</h3>
        <p className="text-gray-600 mb-6">
          Search through 26,567+ health chunks from trusted medical sources
        </p>
        {onNewSearch && (
          <button
            onClick={onNewSearch}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Start Searching
          </button>
        )}
      </div>
    );
  }

  const { query, results, total_results, search_time, suggestions } = searchResults;

  return (
    <div className="space-y-6">
      {/* Search Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Search Results for "{query}"
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Found {total_results} results in {search_time.toFixed(2)} seconds
            </p>
          </div>
          {onNewSearch && (
            <button
              onClick={onNewSearch}
              className="px-4 py-2 text-primary-600 hover:text-primary-700 font-medium"
            >
              New Search
            </button>
          )}
        </div>

        {/* Search Suggestions */}
        {suggestions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-600 mb-2">Related searches:</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 cursor-pointer transition-colors"
                >
                  {suggestion}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Search Results */}
      {results.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search terms or removing filters
          </p>
          <div className="space-y-2 text-sm text-gray-500">
            <p>• Use different keywords</p>
            <p>• Check spelling</p>
            <p>• Try broader search terms</p>
            <p>• Remove category filters</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {results.map((result, index) => (
            <div
              key={result.chunk_id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onResultClick && onResultClick(result)}
            >
              {/* Result Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-primary-600 font-semibold text-sm">
                        {index + 1}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Health Information</h3>
                      <p className="text-sm text-gray-500">{result.source}</p>
                    </div>
                  </div>
                </div>
                
                {/* Confidence Score */}
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">
                      {(result.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  {result.category && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {result.category}
                    </span>
                  )}
                </div>
              </div>

              {/* Result Content */}
              <div className="mb-4">
                <p className="text-gray-700 leading-relaxed">
                  {result.content.length > 300 
                    ? `${result.content.substring(0, 300)}...` 
                    : result.content
                  }
                </p>
              </div>

              {/* Result Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <FileText className="w-4 h-4" />
                    <span>Medical Source</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>Verified Content</span>
                  </div>
                </div>
                
                {onResultClick && (
                  <button className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 font-medium text-sm">
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load More (if needed) */}
      {results.length > 0 && results.length < total_results && (
        <div className="text-center py-6">
          <button className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            Load More Results
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
