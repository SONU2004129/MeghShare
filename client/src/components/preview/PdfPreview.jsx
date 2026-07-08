import React from 'react';
import { Download, ExternalLink } from 'lucide-react';
import Button from '../ui/Button';

export default function PdfPreview({ url, filename }) {
  return (
    <div className="flex flex-col h-full min-h-[400px]">
      <iframe
        src={url}
        title={filename}
        className="w-full flex-1 min-h-[60vh] rounded-lg border border-surface-200 dark:border-surface-700"
      />
      <div className="flex items-center justify-center gap-3 mt-4 pt-4 border-t border-surface-200 dark:border-surface-700">
        <p className="text-xs text-surface-500 dark:text-surface-400">
          PDF not displaying?
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-500 hover:text-primary-600 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          Open in new tab
        </a>
      </div>
    </div>
  );
}
