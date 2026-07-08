import React from 'react';
import Markdown from 'react-markdown';

export default function MarkdownPreview({ content }) {
  if (!content) {
    return (
      <div className="flex items-center justify-center p-8 text-surface-500 dark:text-surface-400">
        No content to display
      </div>
    );
  }

  return (
    <div className="overflow-auto max-h-[70vh] rounded-lg bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 p-6">
      <div className="prose prose-sm dark:prose-invert max-w-none
        prose-headings:text-surface-800 dark:prose-headings:text-white
        prose-p:text-surface-600 dark:prose-p:text-surface-300
        prose-a:text-primary-500 hover:prose-a:text-primary-600
        prose-code:bg-surface-100 dark:prose-code:bg-surface-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm
        prose-pre:bg-surface-900 dark:prose-pre:bg-surface-950 prose-pre:rounded-lg
        prose-img:rounded-lg prose-img:shadow-md
        prose-blockquote:border-primary-500
        prose-strong:text-surface-800 dark:prose-strong:text-white">
        <Markdown>{content}</Markdown>
      </div>
    </div>
  );
}
