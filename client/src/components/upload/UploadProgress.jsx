import React from 'react';
import { Upload } from 'lucide-react';

export default function UploadProgress({ progress, fileName }) {
  return (
    <div className="w-full max-w-2xl mx-auto animate-slide-up">
      <div className="p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/20 animate-pulse-soft">
            <Upload className="w-5 h-5 text-primary-500" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-surface-800 dark:text-surface-200 truncate">
              {fileName || 'Uploading...'}
            </p>
            <p className="text-xs text-surface-500 mt-0.5">
              {progress}% complete
            </p>
          </div>
          <span className="text-2xl font-bold text-primary-500">{progress}%</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-surface-100 dark:bg-surface-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full shimmer-bar animate-shimmer transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
