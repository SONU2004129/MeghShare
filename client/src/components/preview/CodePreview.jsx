import React from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { LANGUAGE_MAP } from '../../utils/constants';

export default function CodePreview({ content, extension }) {
  if (!content) {
    return (
      <div className="flex items-center justify-center p-8 text-surface-500 dark:text-surface-400">
        No content to display
      </div>
    );
  }

  const language = LANGUAGE_MAP[extension?.toLowerCase()] || 'text';

  return (
    <div className="overflow-auto max-h-[70vh] rounded-lg border border-surface-200 dark:border-surface-700">
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        showLineNumbers
        wrapLongLines
        customStyle={{
          margin: 0,
          borderRadius: '0.5rem',
          fontSize: '0.8125rem',
          lineHeight: '1.6',
        }}
        lineNumberStyle={{
          minWidth: '2.5em',
          paddingRight: '1em',
          color: '#636d83',
          userSelect: 'none',
        }}
      >
        {content}
      </SyntaxHighlighter>
    </div>
  );
}
