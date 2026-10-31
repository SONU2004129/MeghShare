import React from 'react';
import { Eye } from 'lucide-react';
import { useVisitorCount } from '../../hooks/useVisitorCount';

/**
 * Public Lifetime Visitor Counter Component.
 *
 * Displays real visitor numbers from persistent storage.
 * Gracefully shows a skeleton pulse during loading,
 * and hides without breaking layout or showing fake numbers if the API fails.
 */
export default function VisitorCounter({ className = '' }) {
  const { count, loading, error } = useVisitorCount();

  // If API/database is unavailable or no real count is loaded, gracefully fall back instead of showing fake data
  if (count === null && !loading) {
    return null;
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full
        bg-white/80 dark:bg-surface-800/80 backdrop-blur-md
        border border-surface-200/80 dark:border-surface-700/80
        shadow-xs text-xs sm:text-sm font-medium
        text-surface-600 dark:text-surface-300 transition-all ${className}`}
      aria-label="Public visitor counter"
    >
      <Eye className="w-4 h-4 text-primary-500 shrink-0" />
      <span>Total Visits:</span>
      {loading && count === null ? (
        <span
          className="inline-block w-10 h-4 bg-surface-200 dark:bg-surface-700 rounded-sm animate-pulse"
          aria-hidden="true"
        />
      ) : (
        <span className="font-semibold text-surface-900 dark:text-white font-mono tracking-tight">
          {typeof count === 'number' ? count.toLocaleString() : '0'}
        </span>
      )}
    </div>
  );
}
