import React, { useState, useEffect } from 'react';
import { 
  User, 
  Activity, 
  BookOpen, 
  TrendingUp, 
  Heart, 
  Target, 
  Calendar,
  BarChart3,
  PieChart,
  Clock,
  Star,
  AlertCircle,
  CheckCircle,
  Edit3,
  Bookmark
} from 'lucide-react';
import { 
  UserProfile, 
  HealthAnalytics, 
  BookmarkResponse, 
  HealthInsight 
} from '../types';
import { apiService } from '../services/api';
import { ProfileTab, BookmarksTab, InsightsTab } from './DashboardTabs';

interface HealthDashboardProps {
  userSession: string;
  onBookmarkClick?: (bookmark: BookmarkResponse) => void;
}

const HealthDashboard: React.FC<HealthDashboardProps> = ({
  userSession,
  onBookmarkClick
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'bookmarks' | 'insights'>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [healthAnalytics, setHealthAnalytics] = useState<HealthAnalytics | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkResponse[]>([]);
  const [insights, setInsights] = useState<HealthInsight[]>([]);

  // Profile editing
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    display_name: '',
    age_range: '',
    gender: '',
    health_interests: [] as string[],
    chronic_conditions: [] as string[],
    health_goals: [] as string[]
  });

  useEffect(() => {
    loadDashboardData();
  }, [userSession]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Load all dashboard data in parallel
      const [profile, analytics, userBookmarks, userInsights] = await Promise.all([
        apiService.getUserProfile(userSession),
        apiService.getHealthAnalytics(userSession),
        apiService.getUserBookmarks(userSession),
        apiService.getHealthInsights(userSession)
      ]);

      setUserProfile(profile);
      setHealthAnalytics(analytics);
      setBookmarks(userBookmarks);
      setInsights(userInsights);

      // Initialize profile form
      setProfileForm({
        display_name: profile.display_name || '',
        age_range: profile.age_range || '',
        gender: profile.gender || '',
        health_interests: profile.health_interests || [],
        chronic_conditions: profile.chronic_conditions || [],
        health_goals: profile.health_goals || []
      });

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async () => {
    if (!userProfile) return;

    try {
      const updatedProfile = await apiService.updateUserProfile(userSession, profileForm);
      setUserProfile(updatedProfile);
      setIsEditingProfile(false);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile. Please try again.');
    }
  };

  const addToList = (listName: keyof typeof profileForm, value: string) => {
    if (value.trim() && Array.isArray(profileForm[listName])) {
      setProfileForm(prev => ({
        ...prev,
        [listName]: [...(prev[listName] as string[]), value.trim()]
      }));
    }
  };

  const removeFromList = (listName: keyof typeof profileForm, index: number) => {
    setProfileForm(prev => ({
      ...prev,
      [listName]: (prev[listName] as string[]).filter((_, i) => i !== index)
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your health dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Dashboard</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadDashboardData}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Dashboard Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Heart className="w-8 h-8 text-primary-600 mr-3" />
              Personal Health Dashboard
            </h1>
            <p className="text-gray-600 mt-1">
              Track your health journey and get personalized insights
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Welcome back,</p>
            <p className="font-semibold text-gray-900">
              {userProfile?.display_name || 'Health Explorer'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'profile', label: 'Profile', icon: User },
              { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
              { id: 'insights', label: 'Insights', icon: TrendingUp },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {id === 'bookmarks' && bookmarks.length > 0 && (
                  <span className="bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full">
                    {bookmarks.length}
                  </span>
                )}
                {id === 'insights' && insights.filter(i => !i.is_read).length > 0 && (
                  <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
                    {insights.filter(i => !i.is_read).length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && (
            <OverviewTab 
              analytics={healthAnalytics} 
              profile={userProfile}
              insights={insights}
            />
          )}
          
          {activeTab === 'profile' && (
            <ProfileTab
              profile={userProfile}
              profileForm={profileForm}
              setProfileForm={setProfileForm}
              isEditing={isEditingProfile}
              setIsEditing={setIsEditingProfile}
              onUpdate={handleProfileUpdate}
              addToList={addToList}
              removeFromList={removeFromList}
            />
          )}
          
          {activeTab === 'bookmarks' && (
            <BookmarksTab 
              bookmarks={bookmarks}
              onBookmarkClick={onBookmarkClick}
            />
          )}
          
          {activeTab === 'insights' && (
            <InsightsTab insights={insights} />
          )}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{
  analytics: HealthAnalytics | null;
  profile: UserProfile | null;
  insights: HealthInsight[];
}> = ({ analytics, profile, insights }) => {
  if (!analytics) return <div>Loading analytics...</div>;

  const unreadInsights = insights.filter(i => !i.is_read);

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-blue-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-600">Conversations</p>
              <p className="text-2xl font-bold text-blue-900">{analytics.conversation_count}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-600">Messages</p>
              <p className="text-2xl font-bold text-green-900">{analytics.message_count}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Bookmark className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-600">Bookmarks</p>
              <p className="text-2xl font-bold text-purple-900">{analytics.bookmark_count}</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-orange-600">New Insights</p>
              <p className="text-2xl font-bold text-orange-900">{unreadInsights.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Most Discussed Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2" />
            Most Discussed Topics
          </h3>
          {analytics.most_discussed_topics.length > 0 ? (
            <div className="space-y-3">
              {analytics.most_discussed_topics.map((topic, index) => (
                <div key={topic.category} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                      index === 0 ? 'bg-blue-500' :
                      index === 1 ? 'bg-green-500' :
                      index === 2 ? 'bg-purple-500' :
                      index === 3 ? 'bg-orange-500' : 'bg-gray-400'
                    }`}></div>
                    <span className="text-gray-700">{topic.category}</span>
                  </div>
                  <span className="font-semibold text-gray-900">{topic.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              Start conversations to see your health topics
            </p>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Recent Activity
          </h3>
          {analytics.recent_discussions.length > 0 ? (
            <div className="space-y-4">
              {analytics.recent_discussions.slice(0, 5).map((discussion) => (
                <div key={discussion.id} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-primary-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {discussion.topic_category}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(discussion.timestamp).toLocaleDateString()}
                    </p>
                    {discussion.keywords && discussion.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {discussion.keywords.slice(0, 3).map((keyword, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {keyword}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">
              No recent discussions yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HealthDashboard;
