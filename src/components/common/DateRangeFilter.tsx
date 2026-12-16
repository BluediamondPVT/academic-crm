'use client';

import React, { useState, useRef } from 'react';
import { CalendarRange, ChevronDown, X } from 'lucide-react';

export type DatePreset =
  | 'all'
  | 'today'
  | 'yesterday'
  | '7days'
  | '30days'
  | 'this_month'
  | '1year'
  | 'custom';

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onChange: (startDate: string, endDate: string) => void;
  defaultPreset?: DatePreset;
}

function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function subtractMonths(date: Date, months: number): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const targetMonth = result.getMonth() - months;
  result.setDate(1);
  result.setMonth(targetMonth);
  const maxDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(date.getDate(), maxDay));
  return result;
}

function parseLocalDateInput(dateStr: string, endOfDay = false): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const [y, m, d] = parts;
  return endOfDay
    ? new Date(y, m - 1, d, 23, 59, 59, 999)
    : new Date(y, m - 1, d, 0, 0, 0, 0);
}

/** Checks whether a record date falls within the inclusive local YYYY-MM-DD start/end bounds. */
export function matchesDateRangeFilter(
  recordDateValue: string | Date | undefined,
  startDate: string,
  endDate: string
): boolean {
  if (!startDate && !endDate) return true;
  if (!recordDateValue) return false;

  const recordDate = new Date(recordDateValue);
  if (isNaN(recordDate.getTime())) return false;

  const fromDate = parseLocalDateInput(startDate, false);
  if (fromDate && recordDate < fromDate) return false;

  const toDate = parseLocalDateInput(endDate, true);
  if (toDate && recordDate > toDate) return false;

  return true;
}

/** Computes local YYYY-MM-DD start/end bounds for a given date preset. */
export function getDateRangeForPreset(preset: DatePreset): {
  startDate: string;
  endDate: string;
} {
  const now = new Date();
  const todayStr = toLocalDateInputValue(now);

  switch (preset) {
    case 'today':
      return { startDate: todayStr, endDate: todayStr };
    case 'yesterday': {
      const yest = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
      const yestStr = toLocalDateInputValue(yest);
      return { startDate: yestStr, endDate: yestStr };
    }
    case '7days': {
      const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
      return { startDate: toLocalDateInputValue(from), endDate: todayStr };
    }
    case '30days': {
      const from = subtractMonths(now, 1);
      return { startDate: toLocalDateInputValue(from), endDate: todayStr };
    }
    case 'this_month': {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return { startDate: toLocalDateInputValue(monthStart), endDate: todayStr };
    }
    case '1year': {
      const from = subtractMonths(now, 12);
      return { startDate: toLocalDateInputValue(from), endDate: todayStr };
    }
    case 'all':
    case 'custom':
    default:
      return { startDate: '', endDate: '' };
  }
}

/** Shared date preset dropdown with expandable Custom From/To date inputs. */
export default function DateRangeFilter({
  startDate,
  endDate,
  onChange,
  defaultPreset = 'all',
}: DateRangeFilterProps) {
  const [preset, setPreset] = useState<DatePreset>(defaultPreset);
  const fromInputRef = useRef<HTMLInputElement>(null);

  const handlePresetChange = (nextPreset: DatePreset) => {
    setPreset(nextPreset);

    if (nextPreset === 'custom') {
      // Focus the From date picker once custom inputs mount
      setTimeout(() => {
        fromInputRef.current?.focus();
      }, 0);
      return;
    }

    const range = getDateRangeForPreset(nextPreset);
    onChange(range.startDate, range.endDate);
  };

  const handleClear = () => {
    setPreset('all');
    onChange('', '');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Date Preset Dropdown */}
      <div className="relative w-full sm:w-44">
        <CalendarRange className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 pointer-events-none" />
        <select
          value={preset}
          onChange={(e) => handlePresetChange(e.target.value as DatePreset)}
          className="w-full pl-9 pr-7 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-slate-400 font-semibold transition-all bg-white appearance-none cursor-pointer text-gray-700"
        >
          <option value="all">All Dates</option>
          <option value="today">Today</option>
          <option value="yesterday">Yesterday</option>
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
          <option value="this_month">This Month</option>
          <option value="1year">Last 1 Year</option>
          <option value="custom">Custom Range</option>
        </select>
        <ChevronDown className="h-4 w-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>

      {/* Custom From -> To Date Inputs (Only when Custom is selected) */}
      {preset === 'custom' && (
        <div className="flex items-center gap-1.5 bg-white border border-gray-200 px-3 py-1.5 rounded-xl shadow-2xs text-xs text-gray-600">
          <CalendarRange className="h-4 w-4 text-emerald-600 shrink-0" />
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
              From:
            </span>
            <input
              ref={fromInputRef}
              type="date"
              value={startDate}
              onChange={(e) => onChange(e.target.value, endDate)}
              className="bg-transparent text-gray-700 text-xs font-semibold focus:outline-none cursor-pointer"
            />
          </div>
          <span className="text-gray-300 font-light mx-0.5">→</span>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
              To:
            </span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onChange(startDate, e.target.value)}
              className="bg-transparent text-gray-700 text-xs font-semibold focus:outline-none cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="ml-1 text-gray-400 hover:text-rose-600 transition-colors p-0.5 rounded-full hover:bg-rose-50 cursor-pointer"
            title="Clear Custom Dates"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
