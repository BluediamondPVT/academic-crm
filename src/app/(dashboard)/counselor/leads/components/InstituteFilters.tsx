'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { INSTITUTE_SOURCES } from '../constants';
import DateRangeFilter from '@/components/common/DateRangeFilter';

interface InstituteFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterBranch: string;
  onFilterBranchChange: (value: string) => void;
  branches: string[];
  filterCourse: string;
  onFilterCourseChange: (value: string) => void;
  filterSource: string;
  onFilterSourceChange: (value: string) => void;
  filterCounselor: string;
  onFilterCounselorChange: (value: string) => void;
  counselors: string[];
  startDate: string;
  endDate: string;
  onDateChange: (startDate: string, endDate: string) => void;
  courses: string[];
}

export default function InstituteFilters({
  searchTerm,
  onSearchChange,
  filterBranch,
  onFilterBranchChange,
  branches,
  filterCourse,
  onFilterCourseChange,
  filterSource,
  onFilterSourceChange,
  filterCounselor,
  onFilterCounselorChange,
  counselors,
  startDate,
  endDate,
  onDateChange,
  courses,
}: InstituteFiltersProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 flex flex-col lg:flex-row justify-between items-center gap-4">
      {/* Search Input */}
      <div className="relative w-full lg:w-80">
        <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search student, mobile, course, city, branch..."
          value={searchTerm}
          onChange={e => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filter Dropdowns */}
      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
        {/* Branch Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase">Branch:</span>
          <select
            value={filterBranch}
            onChange={e => onFilterBranchChange(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="ALL">All Branches</option>
            {branches.map(branch => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase">Filter Course:</span>
          <select
            value={filterCourse}
            onChange={e => onFilterCourseChange(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="ALL">All Courses</option>
            {courses.map(course => (
              <option key={course} value={course}>
                {course}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase">Source:</span>
          <select
            value={filterSource}
            onChange={e => onFilterSourceChange(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="ALL">All Sources</option>
            {INSTITUTE_SOURCES.map(source => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </div>

        {/* Counselor Filter */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 uppercase">Counselor:</span>
          <select
            value={filterCounselor}
            onChange={e => onFilterCounselorChange(e.target.value)}
            className="px-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="ALL">All Counselors</option>
            {counselors.map(counselor => (
              <option key={counselor} value={counselor}>
                {counselor}
              </option>
            ))}
          </select>
        </div>

        {/* Date Filter Dropdown */}
        <DateRangeFilter
          startDate={startDate}
          endDate={endDate}
          onChange={onDateChange}
          defaultPreset="7days"
        />
      </div>
    </div>
  );
}
