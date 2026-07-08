import React from 'react';
import { CloudUpload, FolderOpen } from 'lucide-react';
import FileCard from './FileCard';
import Button from '../ui/Button';

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden animate-pulse">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 bg-surface-200 dark:bg-surface-700 rounded-xl" />
          <div className="w-16 h-5 bg-surface-200 dark:bg-surface-700 rounded-full" />
        </div>
        <div className="h-4 bg-surface-200 dark:bg-surface-700 rounded w-3/4 mb-2" />
        <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/2 mb-3" />
        <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-2/3" />
      </div>
      <div className="h-10 border-t border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800" />
    </div>
  );
}

export default function FileGrid({ files, loading, totalCount, page, totalPages, onPageChange, onPreview }) {
  // Loading state
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  // Empty state
  if (!files || files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
        <div className="p-4 rounded-2xl bg-surface-100 dark:bg-surface-800 mb-4">
          <FolderOpen className="w-12 h-12 text-surface-400" />
        </div>
        <h3 className="text-lg font-semibold text-surface-700 dark:text-surface-300 mb-1">
          No files found
        </h3>
        <p className="text-sm text-surface-500 dark:text-surface-400 mb-4">
          Upload your first file to get started
        </p>
        <Button
          variant="primary"
          icon={CloudUpload}
          onClick={() => document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Upload a File
        </Button>
      </div>
    );
  }

  return (
    <div>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {files.map((file) => (
          <FileCard key={file._id} file={file} onPreview={onPreview} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-surface-600 dark:text-surface-400">
            Page {page} of {totalPages}
            <span className="hidden sm:inline text-surface-400 dark:text-surface-500">
              {' '}• {totalCount} files
            </span>
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
