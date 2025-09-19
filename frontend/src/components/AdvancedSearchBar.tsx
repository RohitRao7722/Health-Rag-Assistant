import React, { useState, useEffect, useRef } from 'react';
import { Search, Filter, Clock, TrendingUp, X, ChevronDown } from 'lucide-react';
import { 
  SearchRequest, 
  SearchResponse, 
  CategoryResponse, 
  SearchHistoryResponse, 
  PopularSearchResponse 
} from '../types';
import { apiService } from '../services/api';

interface AdvancedSearchBarProps {
  onSearch: (results: SearchResponse) => void;
  onClose?: () => void;
  placeholder?: string;
}

const AdvancedSearchBar: React.FC<AdvancedSearchBarProps> = ({
  onSearch,
  onClose,
  placeholder = "Search health information..."
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Data states
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryResponse[]>([]);
  const [popularSearches, setPopularSearches] = useState<PopularSearchResponse[]>([]);
  
  // Refs
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  // Load initial data
  useEffect(() => {
    loadCategories();
    loadSearchHistory();
    loadPopularSearches();
  }, []);

  // Handle autocomplete
  useEffect(() => {
    const debounceTimer = setTimeout(async () => {
      if (query.length >= 2) {
        try {
          const autocompleteSuggestions = await apiService.getAutocomplete(query);
          setSuggestions(autocompleteSuggestions);
          setShowSuggestions(true);
        } catch (error) {
          console.error('Error getting autocomplete:', error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [query]);

  const loadCategories = async () => {
    try {
      const cats = await apiService.getCategories();
      setCategories(cats);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadSearchHistory = async () => {
    try {
      const history = await apiService.getSearchHistory(undefined, 5);
      setSearchHistory(history);
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const loadPopularSearches = async () => {
    try {
      const popular = await apiService.getPopularSearches(5);
      setPopularSearches(popular);
    } catch (error) {
      console.error('Error loading popular searches:', error);
    }
  };

  const handleSearch = async (searchQuery?: string) => {
    const finalQuery = searchQuery || query;
    if (!finalQuery.trim()) return;

    setIsLoading(true);
    setShowSuggestions(false);

    try {
      const searchRequest: SearchRequest = {
        query: finalQuery,
        category: selectedCategory || undefined,
        limit: 10,
        user_session: 'anonymous' // In a real app, use actual user session
      };

      const results = await apiService.advancedSearch(searchRequest);
      onSearch(results);
      
      // Refresh search history after successful search
      await loadSearchHistory();
      
      // Clear the search input
      setQuery('');
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    handleSearch(suggestion);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      if (onClose) onClose();
    }
  };

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node) &&
        !searchInputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <div className="relative">
        <div className="flex items-center bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => {
                if (suggestions.length > 0) setShowSuggestions(true);
              }}
              placeholder={placeholder}
              className="w-full pl-12 pr-4 py-4 text-lg border-none outline-none focus:ring-0"
              disabled={isLoading}
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-gray-50 border-l border-gray-200 px-4 py-4 pr-8 text-gray-700 focus:outline-none focus:bg-gray-100"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name} ({category.chunk_count})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-4 border-l border-gray-200 hover:bg-gray-50 transition-colors ${
              showFilters ? 'bg-primary-50 text-primary-600' : 'text-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
          </button>

          {/* Search Button */}
          <button
            onClick={() => handleSearch()}
            disabled={isLoading || !query.trim()}
            className="px-6 py-4 bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </button>

          {/* Close Button (if provided) */}
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-4 text-gray-400 hover:text-gray-600 border-l border-gray-200"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Autocomplete Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-64 overflow-y-auto"
          >
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center space-x-3"
              >
                <Search className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{suggestion}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="mt-4 bg-white rounded-lg shadow-lg border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Search History */}
            {searchHistory.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Recent Searches
                </h3>
                <div className="space-y-2">
                  {searchHistory.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSuggestionClick(item.query_text)}
                      className="w-full text-left p-2 rounded-lg hover:bg-gray-50 text-sm text-gray-600 border border-gray-100"
                    >
                      <div className="flex justify-between items-center">
                        <span>{item.query_text}</span>
                        <span className="text-xs text-gray-400">
                          {item.result_count} results
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Popular Searches */}
            {popularSearches.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Popular Searches
                </h3>
                <div className="space-y-2">
                  {popularSearches.map((item, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(item.query_text)}
                      className="w-full text-left p-2 rounded-lg hover:bg-gray-50 text-sm text-gray-600 border border-gray-100"
                    >
                      <div className="flex justify-between items-center">
                        <span>{item.query_text}</span>
                        <span className="text-xs text-gray-400">
                          {item.search_count} searches
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedSearchBar;
