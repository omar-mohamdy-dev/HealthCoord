'use client';

import { X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ActiveFilter {
  key: string;
  label: string;
  value: string;
}

interface FilterBarProps {
  activeFilters: ActiveFilter[];
  onRemove: (key: string) => void;
  onClearAll: () => void;
  className?: string;
}

export function FilterBar({ activeFilters, onRemove, onClearAll, className }: FilterBarProps) {
  if (activeFilters.length === 0) return null;

  return (
    <div className={cn('flex items-center gap-2 flex-wrap', className)}>
      <div className="flex items-center gap-1 text-xs text-slate-500">
        <SlidersHorizontal className="w-3 h-3" />
        <span>Filters:</span>
      </div>
      {activeFilters.map((filter) => (
        <span key={filter.key} className="filter-pill">
          <span className="text-slate-500">{filter.label}:</span>
          <span className="font-medium">{filter.value}</span>
          <button
            onClick={() => onRemove(filter.key)}
            className="ml-0.5 hover:text-brand-900 rounded-full"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      {activeFilters.length > 1 && (
        <button
          onClick={onClearAll}
          className="text-xs text-slate-500 hover:text-slate-700 underline underline-offset-2"
        >
          Clear all
        </button>
      )}
    </div>
  );
}

/* ── Column sort header ── */
type SortDir = 'asc' | 'desc' | null;

interface SortableHeaderProps {
  label: string;
  field: string;
  sortField: string | null;
  sortDir: SortDir;
  onSort: (field: string) => void;
  className?: string;
}

export function SortableHeader({ label, field, sortField, sortDir, onSort, className }: SortableHeaderProps) {
  const isActive = sortField === field;
  return (
    <th
      className={cn('px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide cursor-pointer hover:text-slate-700 whitespace-nowrap select-none', className)}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1">
        {label}
        <span className={cn('ml-0.5 transition-opacity', isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50')}>
          {isActive && sortDir === 'asc' ? '↑' : isActive && sortDir === 'desc' ? '↓' : '↕'}
        </span>
      </div>
    </th>
  );
}
