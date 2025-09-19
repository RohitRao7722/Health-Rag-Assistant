import React, { useState } from 'react';
import { 
  User, 
  Edit3, 
  Save, 
  X, 
  Plus, 
  Trash2, 
  Calendar,
  Heart,
  Target,
  Bookmark,
  ExternalLink,
  Star,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp
} from 'lucide-react';
import { 
  UserProfile, 
  BookmarkResponse, 
  HealthInsight 
} from '../types';

// Profile Tab Component
interface ProfileForm {
  display_name: string;
  age_range: string;
  gender: string;
  health_interests: string[];
  chronic_conditions: string[];
  health_goals: string[];
}

interface ProfileTabProps {
  profile: UserProfile | null;
  profileForm: ProfileForm;
  setProfileForm: (form: ProfileForm) => void;
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
  onUpdate: () => void;
  addToList: (listName: keyof ProfileForm, value: string) => void;
  removeFromList: (listName: keyof ProfileForm, index: number) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  profile,
  profileForm,
  setProfileForm,
  isEditing,
  setIsEditing,
  onUpdate,
  addToList,
  removeFromList
}) => {
  const [newItems, setNewItems] = useState({
    health_interests: '',
    chronic_conditions: '',
    health_goals: ''
  });

  const handleAddItem = (listName: keyof typeof newItems) => {
    if (newItems[listName].trim()) {
      addToList(listName, newItems[listName]);
      setNewItems(prev => ({ ...prev, [listName]: '' }));
    }
  };

  if (!profile) return <div>Loading profile...</div>;

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Health Profile</h2>
          <p className="text-gray-600">Manage your personal health information and preferences</p>
        </div>
        <button
          onClick={() => isEditing ? onUpdate() : setIsEditing(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          {isEditing ? <Save className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
          <span>{isEditing ? 'Save Changes' : 'Edit Profile'}</span>
        </button>
      </div>

      {/* Basic Information */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <User className="w-5 h-5 mr-2" />
          Basic Information
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Display Name
            </label>
            {isEditing ? (
              <input
                type="text"
                value={profileForm.display_name}
                onChange={(e) => setProfileForm({ ...profileForm, display_name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Enter your name"
              />
            ) : (
              <p className="text-gray-900 py-2">{profile.display_name || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Age Range
            </label>
            {isEditing ? (
              <select
                value={profileForm.age_range}
                onChange={(e) => setProfileForm({ ...profileForm, age_range: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Select age range</option>
                <option value="18-25">18-25</option>
                <option value="26-35">26-35</option>
                <option value="36-45">36-45</option>
                <option value="46-55">46-55</option>
                <option value="56-65">56-65</option>
                <option value="65+">65+</option>
              </select>
            ) : (
              <p className="text-gray-900 py-2">{profile.age_range || 'Not set'}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Gender
            </label>
            {isEditing ? (
              <select
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
            ) : (
              <p className="text-gray-900 py-2">{profile.gender || 'Not set'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Health Interests */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Heart className="w-5 h-5 mr-2" />
          Health Interests
        </h3>
        
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {profileForm.health_interests.map((interest: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
              >
                {interest}
                {isEditing && (
                  <button
                    onClick={() => removeFromList('health_interests', index)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          
          {isEditing && (
            <div className="flex space-x-2">
              <input
                type="text"
                value={newItems.health_interests}
                onChange={(e) => setNewItems({ ...newItems, health_interests: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem('health_interests')}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add health interest (e.g., Nutrition, Exercise, Mental Health)"
              />
              <button
                onClick={() => handleAddItem('health_interests')}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chronic Conditions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          Chronic Conditions
        </h3>
        
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {profileForm.chronic_conditions.map((condition: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-red-100 text-red-800"
              >
                {condition}
                {isEditing && (
                  <button
                    onClick={() => removeFromList('chronic_conditions', index)}
                    className="ml-2 text-red-600 hover:text-red-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          
          {isEditing && (
            <div className="flex space-x-2">
              <input
                type="text"
                value={newItems.chronic_conditions}
                onChange={(e) => setNewItems({ ...newItems, chronic_conditions: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem('chronic_conditions')}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add chronic condition (e.g., Diabetes, Hypertension)"
              />
              <button
                onClick={() => handleAddItem('chronic_conditions')}
                className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Health Goals */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Target className="w-5 h-5 mr-2" />
          Health Goals
        </h3>
        
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {profileForm.health_goals.map((goal: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
              >
                {goal}
                {isEditing && (
                  <button
                    onClick={() => removeFromList('health_goals', index)}
                    className="ml-2 text-green-600 hover:text-green-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
          
          {isEditing && (
            <div className="flex space-x-2">
              <input
                type="text"
                value={newItems.health_goals}
                onChange={(e) => setNewItems({ ...newItems, health_goals: e.target.value })}
                onKeyPress={(e) => e.key === 'Enter' && handleAddItem('health_goals')}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                placeholder="Add health goal (e.g., Lose weight, Exercise more, Reduce stress)"
              />
              <button
                onClick={() => handleAddItem('health_goals')}
                className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {isEditing && (
        <div className="flex justify-end space-x-3">
          <button
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onUpdate}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Save Changes
          </button>
        </div>
      )}
    </div>
  );
};

// Bookmarks Tab Component
interface BookmarksTabProps {
  bookmarks: BookmarkResponse[];
  onBookmarkClick?: (bookmark: BookmarkResponse) => void;
}

export const BookmarksTab: React.FC<BookmarksTabProps> = ({
  bookmarks,
  onBookmarkClick
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">Saved Health Information</h2>
        <p className="text-gray-600">Your bookmarked responses and important health information</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-12">
          <Bookmark className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookmarks yet</h3>
          <p className="text-gray-600">
            Start bookmarking important health information from your conversations
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((bookmark) => (
            <div
              key={bookmark.id}
              className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onBookmarkClick && onBookmarkClick(bookmark)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Bookmark className="w-4 h-4 text-primary-600" />
                    <span className="text-sm text-gray-500">
                      Saved on {new Date(bookmark.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <p className="text-gray-900 leading-relaxed">
                      {bookmark.content.length > 200 
                        ? `${bookmark.content.substring(0, 200)}...` 
                        : bookmark.content
                      }
                    </p>
                  </div>

                  {bookmark.note && (
                    <div className="mb-3 p-3 bg-yellow-50 border-l-4 border-yellow-400">
                      <p className="text-sm text-yellow-800">
                        <strong>Note:</strong> {bookmark.note}
                      </p>
                    </div>
                  )}

                  {bookmark.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {bookmark.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {bookmark.sources.length > 0 && (
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <ExternalLink className="w-3 h-3" />
                      <span>{bookmark.sources.length} source(s)</span>
                    </div>
                  )}
                </div>

                <button className="text-gray-400 hover:text-primary-600 transition-colors">
                  <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Insights Tab Component
interface InsightsTabProps {
  insights: HealthInsight[];
}

export const InsightsTab: React.FC<InsightsTabProps> = ({ insights }) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'high' | 'medium' | 'low'>('all');

  const filteredInsights = insights.filter(insight => {
    if (filter === 'unread') return !insight.is_read;
    if (filter === 'high' || filter === 'medium' || filter === 'low') return insight.priority === filter;
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'trend': return TrendingUp;
      case 'recommendation': return Star;
      case 'alert': return AlertCircle;
      case 'summary': return CheckCircle;
      default: return TrendingUp;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Health Insights</h2>
          <p className="text-gray-600">AI-generated insights based on your health discussions</p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="all">All Insights</option>
          <option value="unread">Unread</option>
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
      </div>

      {filteredInsights.length === 0 ? (
        <div className="text-center py-12">
          <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No insights available</h3>
          <p className="text-gray-600">
            Continue your health conversations to receive personalized insights
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInsights.map((insight) => {
            const IconComponent = getInsightIcon(insight.type);
            return (
              <div
                key={insight.id}
                className={`bg-white border rounded-lg p-6 ${
                  !insight.is_read ? 'border-primary-200 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className={`p-2 rounded-lg ${
                      !insight.is_read ? 'bg-primary-100' : 'bg-gray-100'
                    }`}>
                      <IconComponent className={`w-5 h-5 ${
                        !insight.is_read ? 'text-primary-600' : 'text-gray-600'
                      }`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(insight.priority)}`}>
                          {insight.priority}
                        </span>
                        {!insight.is_read && (
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            New
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-700 mb-3">{insight.description}</p>
                      
                      {insight.related_topics.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {insight.related_topics.map((topic, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(insight.created_at).toLocaleDateString()}</span>
                        </div>
                        {insight.confidence_score && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3" />
                            <span>{Math.round(insight.confidence_score * 100)}% confidence</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
