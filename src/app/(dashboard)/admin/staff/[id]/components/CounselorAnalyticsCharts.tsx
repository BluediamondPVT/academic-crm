"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PolarAngleAxis,
} from "recharts";
import {
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
  Award,
  IndianRupee,
  Gauge,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  InstituteRecord,
  StudentRecord,
} from "@/app/(dashboard)/counselor/leads/types";

interface CounselorAnalyticsChartsProps {
  activeTrack: "institute" | "academic";
  instituteLeads: InstituteRecord[];
  academicLeads: StudentRecord[];
  totalLeadsCount: number;
  totalAdmissionsCount: number;
  conversionRate: number;
  totalCourseFeeValue: number;
  totalCollectedFee: number;
  totalPendingFee: number;
}

const STATUS_COLORS: Record<string, string> = {
  Admission: "#10b981",
  Enrolled: "#10b981",
  "Follow-Up": "#f59e0b",
  "New Lead": "#3b82f6",
  Hot: "#f97316",
  "Center Visit": "#8b5cf6",
  Visit: "#8b5cf6",
  "Active On Call": "#06b6d4",
  "Demo / Counseling": "#14b8a6",
  "Online Counseling": "#14b8a6",
  Processing: "#6366f1",
  "Batch Processing": "#ec4899",
  Future: "#0ea5e9",
  Hold: "#eab308",
  Lost: "#ef4444",
  Cold: "#64748b",
};

const FALLBACK_PALETTE = [
  "#4f46e5",
  "#10b981",
  "#f59e0b",
  "#06b6d4",
  "#ec4899",
  "#8b5cf6",
  "#f97316",
  "#ef4444",
];

function formatCompactINR(val: number): string {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${(val / 1000).toFixed(0)}k`;
  return `₹${val}`;
}

function getDateKey(dateStr?: string): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
  payload?: Record<string, unknown>;
}

function CustomTooltip({
  active,
  payload,
  label,
  isCurrency = false,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
  isCurrency?: boolean;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-[#112a46]/95 backdrop-blur-md text-white px-3.5 py-2.5 rounded-xl shadow-xl border border-white/10 text-xs space-y-1 min-w-[140px]">
      {label && (
        <div className="font-bold text-indigo-200 border-b border-white/10 pb-1 mb-1">
          {label}
        </div>
      )}
      {payload.map((entry, idx) => {
        const numericVal = Number(entry.value ?? 0);
        const formatted = isCurrency
          ? `₹${numericVal.toLocaleString("en-IN")}`
          : numericVal.toLocaleString("en-IN");
        return (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-200">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || "#6366f1" }}
              />
              {entry.name}
            </span>
            <span className="font-extrabold text-white">{formatted}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function CounselorAnalyticsCharts({
  activeTrack,
  instituteLeads,
  academicLeads,
  totalLeadsCount,
  totalAdmissionsCount,
  conversionRate,
  totalCourseFeeValue,
  totalCollectedFee,
  totalPendingFee,
}: CounselorAnalyticsChartsProps) {
  const [collapsed, setCollapsed] = useState(false);
  const isInstitute = activeTrack === "institute";

  // 1. Daily Leads vs Admissions Trend
  const dailyTrendData = useMemo(() => {
    const map: Record<
      string,
      { dateKey: string; leads: number; admissions: number }
    > = {};

    if (isInstitute) {
      for (const r of instituteLeads) {
        const key = getDateKey(r.createdAt);
        if (!key) continue;
        if (!map[key]) map[key] = { dateKey: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (r.status === "Admission" || r.status === "Enrolled") {
          const admKey =
            getDateKey(r.admissionDate || r.updatedAt || r.createdAt) || key;
          if (!map[admKey])
            map[admKey] = { dateKey: admKey, leads: 0, admissions: 0 };
          map[admKey].admissions += 1;
        }
      }
    } else {
      for (const s of academicLeads) {
        const key = getDateKey(s.createdAt);
        if (!key) continue;
        if (!map[key]) map[key] = { dateKey: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (s.status === "Admission") {
          const admKey = getDateKey(s.updatedAt || s.createdAt) || key;
          if (!map[admKey])
            map[admKey] = { dateKey: admKey, leads: 0, admissions: 0 };
          map[admKey].admissions += 1;
        }
      }
    }

    return Object.values(map)
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey))
      .slice(-20)
      .map((item) => ({
        ...item,
        label: formatShortDate(item.dateKey),
      }));
  }, [isInstitute, instituteLeads, academicLeads]);

  // 2. Status Donut Data
  const statusPieData = useMemo(() => {
    const counts: Record<string, number> = {};
    const rows = isInstitute ? instituteLeads : academicLeads;
    for (const row of rows) {
      const st = row.status || "New Lead";
      counts[st] = (counts[st] || 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], idx) => ({
        name,
        value,
        color:
          STATUS_COLORS[name] ||
          FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length],
        pct:
          totalLeadsCount > 0 ? Math.round((value / totalLeadsCount) * 100) : 0,
      }));
  }, [isInstitute, instituteLeads, academicLeads, totalLeadsCount]);

  // 3. Fee Recovery Gauge & Radial Data
  const feeRecoveryRate =
    totalCourseFeeValue > 0
      ? Math.min(
          100,
          Math.round((totalCollectedFee / totalCourseFeeValue) * 100),
        )
      : 0;

  const radialData = useMemo(
    () => [
      {
        name: "Fee Recovery",
        value: feeRecoveryRate,
        fill: "#10b981",
      },
      {
        name: "Conversion",
        value: Math.min(100, conversionRate),
        fill: "#6366f1",
      },
    ],
    [feeRecoveryRate, conversionRate],
  );

  // 4. Fee & Revenue Comparison Data
  const feeBarData = useMemo(
    () => [
      {
        name: "Total Fee",
        amount: totalCourseFeeValue,
        fill: "#3b82f6",
      },
      {
        name: "Collected",
        amount: totalCollectedFee,
        fill: "#10b981",
      },
      {
        name: "Pending",
        amount: totalPendingFee,
        fill: "#f43f5e",
      },
    ],
    [totalCourseFeeValue, totalCollectedFee, totalPendingFee],
  );

  // 5. Source / University Performance (Leads vs Admissions)
  const sourceConversionData = useMemo(() => {
    const map: Record<
      string,
      { name: string; leads: number; admissions: number }
    > = {};
    if (isInstitute) {
      for (const r of instituteLeads) {
        const key = r.enquiredFrom || "Walk-in";
        if (!map[key]) map[key] = { name: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (r.status === "Admission" || r.status === "Enrolled") {
          map[key].admissions += 1;
        }
      }
    } else {
      for (const s of academicLeads) {
        const key = s.universityName || "Unknown";
        if (!map[key]) map[key] = { name: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (s.status === "Admission") {
          map[key].admissions += 1;
        }
      }
    }
    return Object.values(map)
      .sort((a, b) => b.leads - a.leads)
      .slice(0, 6)
      .map((item) => ({
        ...item,
        shortName:
          item.name.length > 14 ? `${item.name.slice(0, 12)}…` : item.name,
      }));
  }, [isInstitute, instituteLeads, academicLeads]);

  // 6. Top Courses Demand vs Conversions
  const coursePerformanceData = useMemo(() => {
    const map: Record<
      string,
      { name: string; leads: number; admissions: number }
    > = {};
    if (isInstitute) {
      for (const r of instituteLeads) {
        const key = r.course || "Other";
        if (!map[key]) map[key] = { name: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (r.status === "Admission" || r.status === "Enrolled") {
          map[key].admissions += 1;
        }
      }
    } else {
      for (const s of academicLeads) {
        const key = s.courseName || "Other";
        if (!map[key]) map[key] = { name: key, leads: 0, admissions: 0 };
        map[key].leads += 1;
        if (s.status === "Admission") {
          map[key].admissions += 1;
        }
      }
    }
    return Object.values(map)
      .sort((a, b) => b.leads - a.leads)
      .slice(0, 6)
      .map((item) => ({
        ...item,
        shortName:
          item.name.length > 18 ? `${item.name.slice(0, 16)}…` : item.name,
      }));
  }, [isInstitute, instituteLeads, academicLeads]);

  return (
    <div className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-gray-150 shadow-2xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-[#112a46] tracking-tight">
              Performance Analytics &amp; Visual Reports
            </h2>
            <p className="text-[11px] text-gray-500">
              {isInstitute ? "BDIT Institute" : "Academic Degree"} — A to Z
              visual breakdown for selected date range
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {collapsed ? (
            <>
              Show Charts <ChevronDown className="h-4 w-4" />
            </>
          ) : (
            <>
              Hide Charts <ChevronUp className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="space-y-4">
          {/* Row 1: Daily Trend (2 cols) + Performance Radial Gauges (1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Chart 1: Daily Leads vs Admissions Area Chart */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-indigo-600" />
                    Daily Leads vs Admissions Trend
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Day-wise enquiry inflow &amp; admission conversions
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold">
                  <span className="flex items-center gap-1.5 text-indigo-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                    Leads
                  </span>
                  <span className="flex items-center gap-1.5 text-emerald-600">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Admissions
                  </span>
                </div>
              </div>

              {dailyTrendData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-xs text-gray-400 italic">
                  No activity data in selected date range
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={dailyTrendData}
                      margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient
                          id="gradLeads"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6366f1"
                            stopOpacity={0.35}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6366f1"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                        <linearGradient
                          id="gradAdmissions"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10b981"
                            stopOpacity={0.4}
                          />
                          <stop
                            offset="95%"
                            stopColor="#10b981"
                            stopOpacity={0.02}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f1f5f9"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="label"
                        tick={{
                          fontSize: 11,
                          fill: "#64748b",
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fontSize: 11,
                          fill: "#64748b",
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="leads"
                        name="Leads"
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        fill="url(#gradLeads)"
                        activeDot={{ r: 5, strokeWidth: 0 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="admissions"
                        name="Admissions"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fill="url(#gradAdmissions)"
                        activeDot={{ r: 5, strokeWidth: 0 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Chart 2: Conversion & Fee Recovery Radial Gauges */}
            <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Gauge className="h-4 w-4 text-emerald-600" />
                  Efficiency &amp; Recovery Score
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Lead-to-Admission &amp; Fee Collection %
                </p>
              </div>

              <div className="h-48 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="42%"
                    outerRadius="92%"
                    barSize={14}
                    data={radialData}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <PolarAngleAxis
                      type="number"
                      domain={[0, 100]}
                      angleAxisId={0}
                      tick={false}
                    />
                    <RadialBar
                      background={{ fill: "#f1f5f9" }}
                      dataKey="value"
                      cornerRadius={10}
                    />
                    <Tooltip
                      formatter={(value) => [`${value}%`, ""]}
                      contentStyle={{
                        backgroundColor: "#112a46",
                        border: "none",
                        borderRadius: "10px",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-black text-[#112a46]">
                    {conversionRate}%
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    Conv. Rate
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-gray-100">
                <div className="bg-indigo-50/70 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] font-bold text-indigo-600 uppercase">
                    Conversion
                  </div>
                  <div className="text-base font-black text-[#112a46]">
                    {conversionRate}%
                  </div>
                  <div className="text-[10px] text-gray-500">
                    {totalAdmissionsCount}/{totalLeadsCount} leads
                  </div>
                </div>
                <div className="bg-emerald-50/70 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] font-bold text-emerald-700 uppercase">
                    Fee Recovery
                  </div>
                  <div className="text-base font-black text-emerald-700">
                    {feeRecoveryRate}%
                  </div>
                  <div className="text-[10px] text-gray-500">
                    of enrolled fees
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Status Pipeline Donut + Fee & Revenue Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs">
              <div className="mb-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <PieChartIcon className="h-4 w-4 text-purple-600" />
                  Pipeline Status Distribution
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Where leads currently stand across all stages
                </p>
              </div>

              {statusPieData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-xs text-gray-400 italic">
                  No status data in selected range
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="h-56 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusPieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={84}
                          paddingAngle={3}
                          cornerRadius={6}
                        >
                          {statusPieData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} stroke="none" />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-black text-[#112a46]">
                        {totalLeadsCount}
                      </span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase">
                        Total Leads
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {statusPieData.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50/80"
                      >
                        <span className="flex items-center gap-2 font-semibold text-slate-700 truncate">
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate">{item.name}</span>
                        </span>
                        <span className="font-extrabold text-[#112a46] shrink-0">
                          {item.value}{" "}
                          <span className="text-[10px] font-semibold text-gray-400">
                            ({item.pct}%)
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <IndianRupee className="h-4 w-4 text-blue-600" />
                    Fee &amp; Revenue Overview
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Enrolled total fee vs collected vs pending receivable
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                  {feeRecoveryRate}% Collected
                </span>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={feeBarData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 0 }}
                    barSize={48}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#f1f5f9"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "#475569", fontWeight: 700 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCompactINR}
                      tick={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip isCurrency />} />
                    <Bar dataKey="amount" name="Amount" radius={[10, 10, 0, 0]}>
                      {feeBarData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 3: Source/University Conversion + Top Courses Performance */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <BarChart3 className="h-4 w-4 text-cyan-600" />
                    {isInstitute
                      ? "Lead Sources: Leads vs Admissions"
                      : "Universities: Leads vs Admissions"}
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Which {isInstitute ? "source" : "university"} brings actual
                    admissions
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold">
                  <span className="flex items-center gap-1 text-indigo-600">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" />{" "}
                    Leads
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Adm
                  </span>
                </div>
              </div>

              {sourceConversionData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-xs text-gray-400 italic">
                  No {isInstitute ? "source" : "university"} data in range
                </div>
              ) : (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={sourceConversionData}
                      margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f1f5f9"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="shortName"
                        tick={{
                          fontSize: 10,
                          fill: "#475569",
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{
                          fontSize: 11,
                          fill: "#64748b",
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="leads"
                        name="Total Leads"
                        fill="#6366f1"
                        radius={[6, 6, 0, 0]}
                        barSize={18}
                      />
                      <Bar
                        dataKey="admissions"
                        name="Admissions"
                        fill="#10b981"
                        radius={[6, 6, 0, 0]}
                        barSize={18}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-amber-500" />
                    Top Courses: Demand vs Conversions
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    Enquiries &amp; admissions per course
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold">
                  <span className="flex items-center gap-1 text-blue-600">
                    <span className="h-2 w-2 rounded-full bg-blue-500" /> Leads
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Adm
                  </span>
                </div>
              </div>

              {coursePerformanceData.length === 0 ? (
                <div className="h-60 flex items-center justify-center text-xs text-gray-400 italic">
                  No course data in range
                </div>
              ) : (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={coursePerformanceData}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f1f5f9"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{
                          fontSize: 11,
                          fill: "#64748b",
                          fontWeight: 600,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="shortName"
                        width={110}
                        tick={{
                          fontSize: 10,
                          fill: "#334155",
                          fontWeight: 700,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar
                        dataKey="leads"
                        name="Enquiries"
                        fill="#3b82f6"
                        radius={[0, 6, 6, 0]}
                        barSize={12}
                      />
                      <Bar
                        dataKey="admissions"
                        name="Admissions"
                        fill="#10b981"
                        radius={[0, 6, 6, 0]}
                        barSize={12}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
