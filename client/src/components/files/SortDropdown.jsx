import React from 'react';
import { ArrowUpDown } from 'lucide-react';
import { SORT_OPTIONS } from '../../utils/constants';

export default function SortDropdown({ value, onChange }) {
  return (
    <div className="relative inline-flex items-center gap-2">
      <ArrowUpDown className="w-4 h-4 text-surface-400" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-white dark:bg-surface-800 border border-surface-200
          dark:border-surface-700 rounded-xl px-3 py-2 pr-8 text-sm text-surface-700
          dark:text-surface-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50
          focus:border-primary-500 cursor-pointer transition-all"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
