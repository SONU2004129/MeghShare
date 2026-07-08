import React from 'react';
import { Heart, Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-surface-500 dark:text-surface-400 flex items-center gap-1.5">
            Built with <Heart className="w-4 h-4 text-red-500 fill-red-500" /> by
            <span className="font-semibold text-surface-700 dark:text-surface-300">Meghnath</span>
          </p>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg text-surface-400 hover:text-surface-600
                dark:hover:text-surface-300 hover:bg-surface-100
                dark:hover:bg-surface-800 transition-all"
              aria-label="GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
            <span className="text-xs text-surface-400 dark:text-surface-500">
              © {new Date().getFullYear()} MeghShare
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
