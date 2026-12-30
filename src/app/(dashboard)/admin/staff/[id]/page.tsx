'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Mail,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  Laptop,
  GraduationCap,
  ClipboardList,
  Search,
  Eye,
  Edit,
  Phone,
  Loader2,
  AlertCircle,
  Award,
  Sparkles,
  PhoneCall,
  Repeat,
  UserCheck,
} from 'lucide-react';
import DateRangeFilter, {
  getDateRangeForPreset,
  matchesDateRangeFilter,
} from '@/components/common/DateRangeFilter';
import PaginationBar from '@/components/common/PaginationBar';
import { getInstituteStatusBadge } from '@/app/(dashboard)/counselor/leads/constants';
import {
  InstituteRecord,
  StudentRecord,
} from '@/app/(dashboard)/counselor/leads/types';
import CounselorAnalyticsCharts from './components/CounselorAnalyticsCharts';

interface CounselorInfo {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive?: boolean;
  createdAt?: string;
}

interface CounselorTask {
  _id: string;
  title: string;
  status: string;
  priority: string;
  dueDate?: string;
  createdAt?: string;
}

interface CallLogEntry {
  _id: string;
  phoneNumber: string;
  leadId?: string;
  leadName?: string;
  track: 'institute' | 'academic';
  calledAt: string;
}

const PAGE_SIZE = 20;

export default function CounselorProfilePage() {
  const params = useParams();
  const router = useRouter();
  const counselorId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [counselor, setCounselor] = useState<CounselorInfo | null>(null);
  const [instituteLeads, setInstituteLeads] = useState<InstituteRecord[]>([]);
  const [academicLeads, setAcademicLeads] = useState<StudentRecord[]>([]);
  const [tasks, setTasks] = useState<CounselorTask[]>([]);
  const [callLogs, setCallLogs] = useState<CallLogEntry[]>([]);

  const [activeTrack, setActiveTrack] = useState<'institute' | 'academic'>('institute');
  const [activeTab, setActiveTab] = useState<'institute' | 'academic' | 'calls' | 'tasks'>('institute');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const defaultDateRange = getDateRangeForPreset('7days');
  const [startDate, setStartDate] = useState(defaultDateRange.startDate);
  const [endDate, setEndDate] = useState(defaultDateRange.endDate);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!counselorId) return;
    let isMounted = true;

    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`/api/admin/counselors/${counselorId}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Failed to load counselor profile');
        }
        const data = await res.json();
        if (isMounted) {
          setCounselor(data.counselor);
          setInstituteLeads(Array.isArray(data.instituteLeads) ? data.instituteLeads : []);
          setAcademicLeads(Array.isArray(data.academicLeads) ? data.academicLeads : []);
          setTasks(Array.isArray(data.tasks) ? data.tasks : []);
          setCallLogs(Array.isArray(data.callLogs) ? data.callLogs : []);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Unable to load profile');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [counselorId]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchTerm, statusFilter, startDate, endDate]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-3" />
        <p className="text-xs font-semibold text-gray-500">
          Loading counselor profile &amp; analytics...
        </p>
      </div>
    );
  }

  if (error || !counselor) {
    return (
      <div className="max-w-lg mx-auto my-12 bg-white rounded-2xl border border-rose-200 p-6 text-center space-y-4 shadow-xs">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <div>
          <h2 className="text-base font-bold text-slate-900">Unable to load counselor</h2>
          <p className="text-xs text-gray-500 mt-1">{error || 'Counselor not found'}</p>
        </div>
        <button
          type="button"
          onClick={() => router.push('/admin/staff')}
          className="px-4 py-2 bg-[#112a46] text-white text-xs font-bold rounded-xl cursor-pointer"
        >
          Back to Staff
        </button>
      </div>
    );
  }

  const hasDateFilter = Boolean(startDate || endDate);

  const dateFilteredInst = instituteLeads.filter((r) => {
    if (!hasDateFilter) return true;
    return (
      matchesDateRangeFilter(r.createdAt, startDate, endDate) ||
      matchesDateRangeFilter(r.updatedAt, startDate, endDate) ||
      matchesDateRangeFilter(r.remarkUpdatedAt, startDate, endDate)
    );
  });

  const dateFilteredAcad = academicLeads.filter((s) => {
    if (!hasDateFilter) return true;
    return (
      matchesDateRangeFilter(s.createdAt, startDate, endDate) ||
      matchesDateRangeFilter(s.updatedAt, startDate, endDate) ||
      matchesDateRangeFilter(s.remarkUpdatedAt, startDate, endDate)
    );
  });

  // Separate Track-Specific Metrics (Zero Mashup between Institute & Academic)
  const isInstituteTrack = activeTrack === 'institute';

  // Calling Activity Metrics (Date & Track Filtered)
  const dateFilteredCalls = callLogs.filter((c) => {
    if (c.track !== activeTrack) return false;
    if (!hasDateFilter) return true;
    return matchesDateRangeFilter(c.calledAt, startDate, endDate);
  });

  const callGroupsMap = dateFilteredCalls.reduce<
    Record<
      string,
      {
        phoneNumber: string;
        leadName: string;
        count: number;
        firstCalledAt: string;
        lastCalledAt: string;
      }
    >
  >((acc, c) => {
    const phone = c.phoneNumber || 'Unknown';
    if (!acc[phone]) {
      acc[phone] = {
        phoneNumber: phone,
        leadName: c.leadName || 'Unknown Lead',
        count: 0,
        firstCalledAt: c.calledAt,
        lastCalledAt: c.calledAt,
      };
    }
    acc[phone].count += 1;
    if (c.leadName && acc[phone].leadName === 'Unknown Lead') {
      acc[phone].leadName = c.leadName;
    }
    if (new Date(c.calledAt).getTime() > new Date(acc[phone].lastCalledAt).getTime()) {
      acc[phone].lastCalledAt = c.calledAt;
    }
    if (new Date(c.calledAt).getTime() < new Date(acc[phone].firstCalledAt).getTime()) {
      acc[phone].firstCalledAt = c.calledAt;
    }
    return acc;
  }, {});

  const groupedCallRecords = Object.values(callGroupsMap).sort(
    (a, b) => new Date(b.lastCalledAt).getTime() - new Date(a.lastCalledAt).getTime()
  );
  const totalCallsCount = dateFilteredCalls.length;
  const uniquePeopleCalledCount = groupedCallRecords.length;
  const repeatCallsCount = Math.max(0, totalCallsCount - uniquePeopleCalledCount);
  const repeatLeadsCount = groupedCallRecords.filter((g) => g.count > 1).length;

  const instAdmissions = dateFilteredInst.filter(
    (r) => r.status === 'Admission' || r.status === 'Enrolled'
  );
  const acadAdmissions = dateFilteredAcad.filter((s) => s.status === 'Admission');

  const totalLeadsCount = isInstituteTrack
    ? dateFilteredInst.length
    : dateFilteredAcad.length;

  const totalAdmissionsCount = isInstituteTrack
    ? instAdmissions.length
    : acadAdmissions.length;

  const conversionRate =
    totalLeadsCount > 0
      ? Math.round((totalAdmissionsCount / totalLeadsCount) * 100)
      : 0;

  const activePipelineCount = isInstituteTrack
    ? dateFilteredInst.filter((r) =>
        ['Follow-Up', 'Hot', 'Center Visit', 'Active On Call', 'Demo / Counseling'].includes(
          r.status || ''
        )
      ).length
    : dateFilteredAcad.filter((s) =>
        ['Follow-Up', 'Visit', 'Online Counseling', 'Active On Call', 'Processing'].includes(
          s.status || ''
        )
      ).length;

  const totalCourseFeeValue = isInstituteTrack
    ? instAdmissions.reduce((sum, r) => sum + (Number(r.courseFee) || 0), 0)
    : acadAdmissions.reduce((sum, s) => sum + (Number(s.totalFee) || 0), 0);

  const totalCollectedFee = isInstituteTrack
    ? instAdmissions.reduce((sum, r) => sum + (Number(r.paidAmount) || 0), 0)
    : acadAdmissions.reduce((sum, s) => sum + (Number(s.totalPaid) || 0), 0);

  const totalPendingFee = isInstituteTrack
    ? instAdmissions.reduce((sum, r) => {
        const fee = Number(r.courseFee) || 0;
        const paid = Number(r.paidAmount) || 0;
        const rem =
          r.remainingAmount !== undefined
            ? Number(r.remainingAmount)
            : Math.max(0, fee - paid);
        return sum + rem;
      }, 0)
    : acadAdmissions.reduce((sum, s) => {
        const fee = Number(s.totalFee) || 0;
        const paid = Number(s.totalPaid) || 0;
        const rem =
          s.remainingFee !== undefined
            ? Number(s.remainingFee)
            : Math.max(0, fee - paid);
        return sum + rem;
      }, 0);

  // Track-specific Status Breakdown
  const trackStatusCounts = isInstituteTrack
    ? dateFilteredInst.reduce<Record<string, number>>((acc, r) => {
        const st = r.status || 'New Lead';
        acc[st] = (acc[st] || 0) + 1;
        return acc;
      }, {})
    : dateFilteredAcad.reduce<Record<string, number>>((acc, s) => {
        const st = s.status || 'New Lead';
        acc[st] = (acc[st] || 0) + 1;
        return acc;
      }, {});

  // Track-specific Top Courses
  const courseStats = Object.entries(
    isInstituteTrack
      ? dateFilteredInst.reduce<Record<string, number>>((acc, r) => {
          if (r.course) acc[r.course] = (acc[r.course] || 0) + 1;
          return acc;
        }, {})
      : dateFilteredAcad.reduce<Record<string, number>>((acc, s) => {
          if (s.courseName) acc[s.courseName] = (acc[s.courseName] || 0) + 1;
          return acc;
        }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Track-specific 3rd Card (Lead Sources for Institute | Universities for Academic)
  const thirdCardStats = Object.entries(
    isInstituteTrack
      ? dateFilteredInst.reduce<Record<string, number>>((acc, r) => {
          const src = r.enquiredFrom || 'Walk-in';
          acc[src] = (acc[src] || 0) + 1;
          return acc;
        }, {})
      : dateFilteredAcad.reduce<Record<string, number>>((acc, s) => {
          const uni = s.universityName || 'Unknown University';
          acc[uni] = (acc[uni] || 0) + 1;
          return acc;
        }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Filtered Table Data
  const filteredInstTable = dateFilteredInst.filter((r) => {
    const fullName = [r.firstName, r.middleName, r.lastName]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      fullName.includes(q) ||
      r.mobile.includes(searchTerm) ||
      (r.course && r.course.toLowerCase().includes(q)) ||
      (r.enquiredFrom && r.enquiredFrom.toLowerCase().includes(q));
    const matchesStatus =
      statusFilter === 'ALL' || (r.status || 'New Lead') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAcadTable = dateFilteredAcad.filter((s) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.phoneNumber.includes(searchTerm) ||
      s.courseName.toLowerCase().includes(q) ||
      s.universityName.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'ALL' || (s.status || 'New Lead') === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredTasksTable = tasks.filter((t) => {
    const q = searchTerm.toLowerCase();
    return !q || t.title.toLowerCase().includes(q) || t.status.toLowerCase().includes(q);
  });

  const filteredCallsTable = groupedCallRecords.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      !q ||
      c.leadName.toLowerCase().includes(q) ||
      c.phoneNumber.includes(searchTerm)
    );
  });

  const activeRowsCount =
    activeTab === 'institute'
      ? filteredInstTable.length
      : activeTab === 'academic'
      ? filteredAcadTable.length
      : activeTab === 'calls'
      ? filteredCallsTable.length
      : filteredTasksTable.length;

  const totalPages = Math.max(1, Math.ceil(activeRowsCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  const paginatedInst = filteredInstTable.slice(startIndex, startIndex + PAGE_SIZE);
  const paginatedAcad = filteredAcadTable.slice(startIndex, startIndex + PAGE_SIZE);
  const paginatedCalls = filteredCallsTable.slice(startIndex, startIndex + PAGE_SIZE);
  const paginatedTasks = filteredTasksTable.slice(startIndex, startIndex + PAGE_SIZE);

  const initials = counselor.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="space-y-6 font-sans text-gray-800">
      {/* Top Breadcrumb / Back Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-[#112a46] transition-colors cursor-pointer w-max"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <DateRangeFilter
            startDate={startDate}
            endDate={endDate}
            defaultPreset="7days"
            onChange={(s, e) => {
              setStartDate(s);
              setEndDate(e);
            }}
          />
          <Link
            href="/admin/staff"
            className="px-3.5 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 rounded-xl transition-colors"
          >
            Manage Staff
          </Link>
        </div>
      </div>

      {/* Hero Counselor Profile Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#112a46] via-[#17395f] to-indigo-900 p-6 md:p-7 text-white shadow-md">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-400/10 blur-2xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-cyan-400 text-[#112a46] font-black text-xl flex items-center justify-center shadow-lg shrink-0">
              {initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight capitalize">
                  {counselor.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-500/30 border border-indigo-300/40 text-indigo-100">
                  {counselor.role}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                    counselor.isActive !== false
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-500/20 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {counselor.isActive !== false ? '● Active' : '● Inactive'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-indigo-300" />
                  {counselor.email}
                </span>
                {counselor.createdAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-indigo-300" />
                    Joined{' '}
                    {new Date(counselor.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  ID: <span className="font-mono text-[11px]">{counselor._id.slice(-6)}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <div className="px-4 py-2.5 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 text-center min-w-[120px]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                {isInstituteTrack ? 'BDIT Conversion' : 'Acad Conversion'}
              </div>
              <div className="text-xl font-black text-white mt-0.5">
                {conversionRate}%
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-emerald-500/20 backdrop-blur-xs border border-emerald-400/30 text-center min-w-[140px]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                {isInstituteTrack ? 'BDIT Collected' : 'Acad Collected'}
              </div>
              <div className="text-xl font-black text-emerald-300 mt-0.5">
                ₹{totalCollectedFee.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Track Switcher Tabs (Separate Institute & Academic View) */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-150 shadow-2xs w-max">
        <button
          type="button"
          onClick={() => {
            setActiveTrack('institute');
            if (activeTab !== 'tasks') setActiveTab('institute');
            setStatusFilter('ALL');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            isInstituteTrack
              ? 'bg-[#112a46] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Laptop className="h-4 w-4" />
          1. BDIT Institute ({dateFilteredInst.length})
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTrack('academic');
            if (activeTab !== 'tasks') setActiveTab('academic');
            setStatusFilter('ALL');
          }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            !isInstituteTrack
              ? 'bg-[#112a46] text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          2. Academic Degree ({dateFilteredAcad.length})
        </button>
      </div>

      {/* Calling Activity Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-indigo-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Total Calling Clicks
            </span>
            <div className="mt-1 text-2xl font-black text-[#112a46]">
              {totalCallsCount}
            </div>
            <span className="text-[10px] text-indigo-600 font-semibold">
              {isInstituteTrack ? 'BDIT' : 'Academic'} dialer clicks in range
            </span>
          </div>
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <PhoneCall className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Unique People Called
            </span>
            <div className="mt-1 text-2xl font-black text-emerald-600">
              {uniquePeopleCalledCount}
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">
              Distinct student numbers dialed
            </span>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <UserCheck className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-100 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Repeat Calls Made
            </span>
            <div className="mt-1 text-2xl font-black text-amber-600">
              {repeatCallsCount}
            </div>
            <span className="text-[10px] text-amber-600 font-semibold">
              Across {repeatLeadsCount} repeat-called leads
            </span>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <Repeat className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 6 KPI Summary Cards (Track-Specific) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              {isInstituteTrack ? 'BDIT Leads' : 'Academic Leads'}
            </span>
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-[#112a46]">
            {totalLeadsCount}
          </div>
          <span className="text-[10px] text-gray-400 font-semibold">
            {isInstituteTrack ? 'Tech Courses' : 'University Degree'}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Admissions
            </span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-emerald-600">
            {totalAdmissionsCount}
          </div>
          <span className="text-[10px] text-emerald-600 font-semibold">
            {conversionRate}% conversion
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Active Pipeline
            </span>
            <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-black text-amber-600">
            {activePipelineCount}
          </div>
          <span className="text-[10px] text-gray-400 font-semibold">
            Follow-ups &amp; Hot
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Total Fee Value
            </span>
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-lg font-black text-slate-800 truncate">
            ₹{totalCourseFeeValue.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-gray-400 font-semibold">
            Enrolled Fees
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Fees Collected
            </span>
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-lg font-black text-emerald-600 truncate">
            ₹{totalCollectedFee.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-emerald-600 font-semibold">
            Received
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-150 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Pending Balance
            </span>
            <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 text-lg font-black text-rose-600 truncate">
            ₹{totalPendingFee.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-rose-500 font-semibold">
            Receivable
          </span>
        </div>
      </div>

      {/* Status Breakdown + Top Courses & Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Track-Specific Status Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              {isInstituteTrack ? 'Institute Status Breakdown' : 'Academic Status Breakdown'}
            </h3>
            {statusFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(trackStatusCounts).length === 0 ? (
              <span className="text-xs text-gray-400 italic">No leads in range</span>
            ) : (
              Object.entries(trackStatusCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([st, cnt]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setActiveTab(activeTrack);
                      setStatusFilter((prev) => (prev === st ? 'ALL' : st));
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1.5 ${getInstituteStatusBadge(
                      st
                    )} ${statusFilter === st ? 'ring-2 ring-indigo-500/40 scale-105' : ''}`}
                  >
                    <span>{st}</span>
                    <span className="bg-white/80 px-1.5 py-0.2 rounded text-[10px] font-black">
                      {cnt}
                    </span>
                  </button>
                ))
            )}
          </div>
        </div>

        {/* Top Courses */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-emerald-600" />
            {isInstituteTrack ? 'Top BDIT Courses' : 'Top Academic Courses'}
          </h3>
          <div className="space-y-2">
            {courseStats.length === 0 ? (
              <span className="text-xs text-gray-400 italic">No course data</span>
            ) : (
              courseStats.map(([course, count]) => (
                <div
                  key={course}
                  className="flex items-center justify-between text-xs bg-slate-50 px-3 py-1.5 rounded-lg"
                >
                  <span className="font-semibold text-slate-700 truncate pr-2">
                    {course}
                  </span>
                  <span className="font-extrabold text-[#112a46] shrink-0">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Lead Sources / Universities */}
        <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs space-y-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-blue-600" />
            {isInstituteTrack ? 'Lead Sources Breakdown' : 'Top Universities'}
          </h3>
          <div className="space-y-2">
            {thirdCardStats.length === 0 ? (
              <span className="text-xs text-gray-400 italic">
                {isInstituteTrack ? 'No source data' : 'No university data'}
              </span>
            ) : (
              thirdCardStats.map(([label, count]) => (
                <div
                  key={label}
                  className="flex items-center justify-between text-xs bg-slate-50 px-3 py-1.5 rounded-lg"
                >
                  <span className="font-semibold text-slate-700 truncate pr-2">
                    {label}
                  </span>
                  <span className="font-extrabold text-indigo-700 shrink-0">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recharts Visual Analytics Suite */}
      <CounselorAnalyticsCharts
        activeTrack={activeTrack}
        instituteLeads={dateFilteredInst}
        academicLeads={dateFilteredAcad}
        totalLeadsCount={totalLeadsCount}
        totalAdmissionsCount={totalAdmissionsCount}
        conversionRate={conversionRate}
        totalCourseFeeValue={totalCourseFeeValue}
        totalCollectedFee={totalCollectedFee}
        totalPendingFee={totalPendingFee}
      />

      {/* Tabbed Records Container */}
      <div className="bg-white rounded-2xl border border-gray-150 shadow-xs overflow-hidden">
        {/* Tabs & Search Bar */}
        <div className="p-4 md:p-5 border-b border-gray-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTrack('institute');
                setActiveTab('institute');
                setStatusFilter('ALL');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'institute'
                  ? 'bg-[#112a46] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              BDIT Institute ({dateFilteredInst.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTrack('academic');
                setActiveTab('academic');
                setStatusFilter('ALL');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'academic'
                  ? 'bg-[#112a46] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              Academic Degree ({dateFilteredAcad.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('calls');
                setStatusFilter('ALL');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'calls'
                  ? 'bg-[#112a46] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Calling History ({totalCallsCount})
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('tasks');
                setStatusFilter('ALL');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'tasks'
                  ? 'bg-[#112a46] text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <ClipboardList className="h-3.5 w-3.5" />
              Assigned Tasks ({tasks.length})
            </button>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student, phone, course..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            />
          </div>
        </div>

        {/* Tab 1: Institute Leads Table */}
        {activeTab === 'institute' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">#</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Student</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Mobile</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Course</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Source</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Fee (Paid / Total)</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Latest Remark</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {paginatedInst.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center text-gray-400">
                      No institute leads found for this filter.
                    </td>
                  </tr>
                ) : (
                  paginatedInst.map((r, idx) => {
                    const id = r._id || r.id || '';
                    const fullName = [r.firstName, r.middleName, r.lastName].filter(Boolean).join(' ');
                    const fee = Number(r.courseFee) || 0;
                    const paid = Number(r.paidAmount) || 0;

                    return (
                      <tr key={id || idx} className="hover:bg-gray-50/60">
                        <td className="px-4 py-3 text-gray-400 font-semibold">{startIndex + idx + 1}</td>
                        <td className="px-4 py-3 font-bold text-[#112a46]">{fullName}</td>
                        <td className="px-4 py-3 font-semibold text-gray-700">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 text-indigo-500" />
                            {r.mobile}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-semibold">
                            {r.course}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-600">{r.enquiredFrom || 'Walk-in'}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-2 py-0.5 text-[11px] font-bold rounded-md border ${getInstituteStatusBadge(
                              r.status || 'New Lead'
                            )}`}
                          >
                            {r.status || 'New Lead'}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-700">
                          {fee > 0 || paid > 0 ? (
                            <span>
                              ₹{paid.toLocaleString('en-IN')} / ₹{fee.toLocaleString('en-IN')}
                            </span>
                          ) : (
                            <span className="text-gray-400 font-normal">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-gray-600" title={r.remark || ''}>
                          {r.remark || <span className="text-gray-400 italic">No remark</span>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={`/counselor/leads/view/${id}?track=institute`}
                              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                              title="View Lead"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/counselor/leads/edit/${id}?track=institute`}
                              className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                              title="Edit Lead"
                            >
                              <Edit className="h-4 w-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Academic Leads Table */}
        {activeTab === 'academic' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">#</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Student</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Phone</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">University &amp; Course</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Fee (Paid / Total)</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {paginatedAcad.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-400">
                      No academic degree leads found for this filter.
                    </td>
                  </tr>
                ) : (
                  paginatedAcad.map((s, idx) => (
                    <tr key={s._id} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3 text-gray-400 font-semibold">{startIndex + idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-[#112a46]">{s.name}</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{s.phoneNumber}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800">{s.courseName}</div>
                        <div className="text-[10px] text-gray-400">{s.universityName}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                          {s.status || 'New Lead'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-700">
                        ₹{Number(s.totalPaid || 0).toLocaleString('en-IN')} / ₹{Number(s.totalFee || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/counselor/leads/view/${s._id}`}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="View Lead"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            href={`/counselor/leads/edit/${s._id}`}
                            className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg"
                            title="Edit Lead"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab: Calling History & Repeat Calls */}
        {activeTab === 'calls' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">#</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Student Name</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Phone Number</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Call Count</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">First Called</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Last Called</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {paginatedCalls.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      No calling activity recorded in this date range.
                    </td>
                  </tr>
                ) : (
                  paginatedCalls.map((c, idx) => (
                    <tr key={c.phoneNumber} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3 text-gray-400 font-semibold">{startIndex + idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-[#112a46]">{c.leadName}</td>
                      <td className="px-4 py-3 font-semibold text-gray-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5 text-indigo-500" />
                          {c.phoneNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                            c.count > 1
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {c.count}x {c.count > 1 ? `(Repeat +${c.count - 1})` : '(First Call)'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {new Date(c.firstCalledAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3 text-gray-700 font-medium">
                        {new Date(c.lastCalledAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Assigned Tasks Table */}
        {activeTab === 'tasks' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/70">
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">#</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Task Title</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Priority</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Status</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100">Due Date</th>
                  <th className="px-4 py-3 text-[11px] font-bold text-gray-500 uppercase border-b border-gray-100 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {paginatedTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      No tasks assigned to this counselor.
                    </td>
                  </tr>
                ) : (
                  paginatedTasks.map((t, idx) => (
                    <tr key={t._id} className="hover:bg-gray-50/60">
                      <td className="px-4 py-3 text-gray-400 font-semibold">{startIndex + idx + 1}</td>
                      <td className="px-4 py-3 font-bold text-[#112a46]">{t.title}</td>
                      <td className="px-4 py-3 font-semibold">{t.priority}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {t.dueDate
                          ? new Date(t.dueDate).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })
                          : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/tasks/${t._id}`}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg inline-flex"
                          title="Open Task"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <PaginationBar
          currentPage={safePage}
          totalItems={activeRowsCount}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}
