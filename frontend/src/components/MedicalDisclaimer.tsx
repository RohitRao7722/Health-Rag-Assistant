import React from 'react';
import { AlertTriangle, Shield } from 'lucide-react';

interface MedicalDisclaimerProps {
  variant?: 'compact' | 'full';
  className?: string;
}

const MedicalDisclaimer: React.FC<MedicalDisclaimerProps> = ({ 
  variant = 'compact', 
  className = '' 
}) => {
  if (variant === 'compact') {
    return (
      <div className={`bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-lg p-3 ${className}`}>
        <div className="flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-yellow-800 dark:text-yellow-200">
            <strong>Medical Disclaimer:</strong> This information is for educational purposes only. 
            Always consult healthcare professionals for medical advice, diagnosis, or treatment.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl p-6 ${className}`}>
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/50 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-2">
            Important Medical Disclaimer
          </h3>
          <div className="text-sm text-yellow-800 dark:text-yellow-200 space-y-2">
            <p>
              <strong>This AI assistant provides general health information for educational purposes only.</strong> 
              The information provided should not be considered as medical advice, diagnosis, or treatment recommendations.
            </p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Always consult with qualified healthcare professionals for medical concerns</li>
              <li>Seek immediate medical attention for emergencies</li>
              <li>Do not delay or avoid seeking medical care based on AI-generated information</li>
              <li>Individual health conditions vary and require personalized medical evaluation</li>
            </ul>
            <p className="font-medium">
              If you're experiencing a medical emergency, contact emergency services immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedicalDisclaimer;
