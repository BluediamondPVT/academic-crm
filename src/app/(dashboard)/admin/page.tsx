'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  GraduationCap,
  ClipboardList,
  CheckCircle2,
  TrendingUp,
  Headset,
  Building,
  ArrowRight,
  Plus,
  RefreshCw,
  ExternalLink,
  Laptop
} from 'lucide-react';

interface AdminStats {
  totalLeads: number;
  confirmedAdmissions: number;
  totalUniversities: number;
  totalStaff: number;
  pendingTasks: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats>({
    totalLeads: 0,
    confirmedAdmissions: 0,
    totalUniversities: 0,
    totalStaff: 0,
    pendingTasks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [studentsRes, uniRes, staffRes, tasksRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/admin/universities'),
        fetch('/api/admin/counselors'),
        fetch('/api/admin/tasks'),
      ]);

      const [students, universities, staff, tasksData] = await Promise.all([
        studentsRes.ok ? studentsRes.json() : [],
        uniRes.ok ? uniRes.json() : [],
        staffRes.ok ? staffRes.json() : [],
        tasksRes.ok ? tasksRes.json() : { data: [] },
      ]);

      const totalLeads = Array.isArray(students) ? students.length : 0;
      const confirmedAdmissions = Array.isArray(students)
        ? students.filter((s: any) => s.status === 'Admission').length
        : 0;
      const totalUniversities = Array.isArray(universities) ? universities.length : 0;
      const totalStaff = Array.isArray(staff) ? staff.length : 0;
      const pendingTasks = Array.isArray(tasksData.data)
        ? tasksData.data.filter((t: any) => t.status !== 'COMPLETED').length
        : 0;

      setStats({
        totalLeads,
        confirmedAdmissions,
        totalUniversities,
        totalStaff,
        pendingTasks,
      });
    } catch (err) {
      console.error('Error loading admin dashboard stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAdminData();
  };

  return (
    <div className="space-y-6 font-sans text-gray-800 pb-12 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-2 backdrop-blur-sm border border-blue-500/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Super Administrator Console</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              System Admin Overview
            </h1>
            <p className="mt-1 text-xs text-slate-300 max-w-xl">
              Full control over academic leads, team counselors, partner universities, and operations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/10 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>

            <Link
              href="/admin/staff"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/30 transition-all cursor-pointer"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Manage Team</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Leads */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Enquiries</span>
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Headset className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-[#112a46]">{stats.totalLeads}</div>
            <p className="mt-1 text-[11px] text-gray-400">Total pipeline entries</p>
          </div>
        </div>

        {/* Confirmed Admissions */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Admissions</span>
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-[#112a46]">{stats.confirmedAdmissions}</div>
            <p className="mt-1 text-[11px] text-emerald-600 font-semibold">Enrolled students</p>
          </div>
        </div>

        {/* Universities */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Universities</span>
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
              <GraduationCap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-[#112a46]">{stats.totalUniversities}</div>
            <p className="mt-1 text-[11px] text-purple-600 font-semibold">Partner institutions</p>
          </div>
        </div>

        {/* Staff Members */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Team Members</span>
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-[#112a46]">{stats.totalStaff}</div>
            <p className="mt-1 text-[11px] text-amber-600 font-semibold">Counselors & staff</p>
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-gray-100 hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Open Tasks</span>
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-[#112a46]">{stats.pendingTasks}</div>
            <p className="mt-1 text-[11px] text-rose-600 font-semibold">Pending / In-progress</p>
          </div>
        </div>
      </div>

      {/* Quick Navigation Panels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/staff"
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Staff Management</h3>
              <p className="text-[11px] text-gray-400">Add, edit roles & passwords</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-blue-600">
            <span>Manage Users</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/admin/universities"
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-sm transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Universities & Fees</h3>
              <p className="text-[11px] text-gray-400">Configure courses & payouts</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-purple-600">
            <span>Course Catalog</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/admin/tasks"
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-rose-200 hover:shadow-sm transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-all">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Task Assignments</h3>
              <p className="text-[11px] text-gray-400">Delegate tasks with chat</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-rose-600">
            <span>Assign Tasks</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/admissions"
          className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-sm transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Confirmed Admissions</h3>
              <p className="text-[11px] text-gray-400">Ledger & payments summary</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs font-bold text-emerald-600">
            <span>View Ledger</span>
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  );
}
