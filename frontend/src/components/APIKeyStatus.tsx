import React, { useState, useEffect } from 'react';
import { Key, CheckCircle, AlertTriangle, X, Settings } from 'lucide-react';

interface APIKeyStatusProps {
  sessionId?: string;
  onKeyRequired?: () => void;
}

interface KeyStatus {
  is_default_key_active: boolean;
  default_key_limit_exceeded: boolean;
  user_key_required: boolean;
  error_message?: string;
}

const APIKeyStatus: React.FC<APIKeyStatusProps> = ({ sessionId, onKeyRequired }) => {
  const [keyStatus, setKeyStatus] = useState<KeyStatus | null>(null);
  const [userKeyActive, setUserKeyActive] = useState(false);
  const [showStatus, setShowStatus] = useState(false);

  useEffect(() => {
    checkKeyStatus();
    // Check if user has provided a key
    const hasUserKey = sessionId && localStorage.getItem(`user_api_key_${sessionId}`);
    setUserKeyActive(!!hasUserKey);
  }, [sessionId]);

  const checkKeyStatus = async () => {
    try {
      const response = await fetch('/api/key-status');
      if (response.ok) {
        const status = await response.json();
        setKeyStatus(status);
        
        // Auto-show status if there's an issue
        if (status.user_key_required || status.default_key_limit_exceeded) {
          setShowStatus(true);
        }
      }
    } catch (error) {
      console.error('Failed to check API key status:', error);
    }
  };

  const removeUserKey = async () => {
    if (!sessionId) return;
    
    try {
      const response = await fetch(`/api/user-key/${sessionId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        localStorage.removeItem(`user_api_key_${sessionId}`);
        setUserKeyActive(false);
        checkKeyStatus();
      }
    } catch (error) {
      console.error('Failed to remove user API key:', error);
    }
  };

  if (!keyStatus) return null;

  const getStatusColor = () => {
    if (userKeyActive) return 'text-green-600 dark:text-green-400';
    if (keyStatus.is_default_key_active) return 'text-green-600 dark:text-green-400';
    if (keyStatus.user_key_required) return 'text-red-600 dark:text-red-400';
    return 'text-yellow-600 dark:text-yellow-400';
  };

  const getStatusIcon = () => {
    if (userKeyActive || keyStatus.is_default_key_active) {
      return <CheckCircle className="w-4 h-4" />;
    }
    return <AlertTriangle className="w-4 h-4" />;
  };

  const getStatusText = () => {
    if (userKeyActive) return 'Using your API key';
    if (keyStatus.is_default_key_active) return 'Default API key active';
    if (keyStatus.user_key_required) return 'API key required';
    return 'API key status unknown';
  };

  return (
    <div className="relative">
      {/* Status indicator button */}
      <button
        onClick={() => setShowStatus(!showStatus)}
        className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
          userKeyActive || keyStatus.is_default_key_active
            ? 'bg-green-100 dark:bg-green-900/20 hover:bg-green-200 dark:hover:bg-green-900/30'
            : keyStatus.user_key_required
            ? 'bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30'
            : 'bg-yellow-100 dark:bg-yellow-900/20 hover:bg-yellow-200 dark:hover:bg-yellow-900/30'
        } ${getStatusColor()}`}
      >
        {getStatusIcon()}
        <span>{getStatusText()}</span>
        <Settings className="w-3 h-3" />
      </button>

      {/* Status dropdown */}
      {showStatus && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-900 dark:text-white">API Key Status</h3>
              <button
                onClick={() => setShowStatus(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Default key status */}
              <div className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  keyStatus.is_default_key_active ? 'bg-green-500' : 'bg-red-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Default API Key
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {keyStatus.is_default_key_active 
                      ? 'Active and working normally'
                      : keyStatus.default_key_limit_exceeded
                      ? 'Rate limit exceeded'
                      : 'Not available'
                    }
                  </p>
                </div>
              </div>

              {/* User key status */}
              <div className="flex items-start space-x-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  userKeyActive ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Your API Key
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {userKeyActive 
                      ? 'Active and being used for requests'
                      : 'Not provided'
                    }
                  </p>
                </div>
                {userKeyActive && (
                  <button
                    onClick={removeUserKey}
                    className="text-xs text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Error message */}
              {keyStatus.error_message && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded p-2">
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {keyStatus.error_message}
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                {keyStatus.user_key_required && !userKeyActive && (
                  <button
                    onClick={() => {
                      setShowStatus(false);
                      onKeyRequired?.();
                    }}
                    className="w-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium py-2 px-3 rounded transition-colors"
                  >
                    Provide Your API Key
                  </button>
                )}
                
                {userKeyActive && (
                  <div className="text-xs text-gray-600 dark:text-gray-300 text-center">
                    Your API key is being used for all requests
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default APIKeyStatus;
