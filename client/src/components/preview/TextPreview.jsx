import React from 'react';

export default function TextPreview({ content }) {
  if (!content) {
    return (
      <div className="flex items-center justify-center p-8 text-surface-500 dark:text-surface-400">
        No content to display
      </div>
    );
  }

  const lines = content.split('\n');

  return (
    <div className="overflow-auto max-h-[70vh] rounded-lg bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700">
      <div className="flex">
        {/* Line Numbers */}
        <div className="select-none px-3 py-4 text-right border-r border-surface-200 dark:border-surface-700 bg-surface-100 dark:bg-surface-800/50">
          {lines.map((_, i) => (
            <div key={i} className="text-xs leading-6 text-surface-400 dark:text-surface-500 font-mono">
              {i + 1}
            </div>
          ))}
        </div>
        {/* Content */}
        <pre className="flex-1 p-4 text-sm leading-6 font-mono text-surface-800 dark:text-surface-200 whitespace-pre-wrap break-words overflow-x-auto">
          {content}
        </pre>
      </div>
    </div>
  );
}
