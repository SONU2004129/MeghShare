import React from 'react';
import { X } from 'lucide-react';
import { ALLOWED_EXTENSIONS } from '../../utils/constants';

export default function FilterBar({ category, activeExtensions = [], onToggle, onClear }) {
  // Get extensions for the selected category, or all if 'All'
  const extensions =
    category === 'All'
      ? Object.values(ALLOWED_EXTENSIONS).flat()
      : ALLOWED_EXTENSIONS[category] || [];

  if (extensions.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {extensions.map((ext) => {
        const isActive = activeExtensions.includes(ext);
        return (
          <button
            key={ext}
            onClick={() => onToggle(ext)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200
              ${isActive
                ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25'
                : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 border border-surface-200 dark:border-surface-700'
              }`}
          >
            .{ext}
          </button>
        );
      })}
      {activeExtensions.length > 0 && (
        <button
          onClick={onClear}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
            text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <X className="w-3 h-3" />
          Clear
        </button>
      )}
    </div>
  );
}
