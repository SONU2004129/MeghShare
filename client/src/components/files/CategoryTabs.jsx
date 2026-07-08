import React from 'react';
import { FileText, Code, Image, Layers } from 'lucide-react';
import { CATEGORIES } from '../../utils/constants';

const icons = {
  All: Layers,
  Documents: FileText,
  Programming: Code,
  Images: Image,
};

export default function CategoryTabs({ active, onChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {CATEGORIES.map((cat) => {
        const Icon = icons[cat] || Layers;
        const isActive = active === cat;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
              whitespace-nowrap transition-all duration-200
              ${isActive
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                : 'bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700 border border-surface-200 dark:border-surface-700'
              }`}
          >
            <Icon className="w-4 h-4" />
            {cat}
          </button>
        );
      })}
    </div>
  );
}
