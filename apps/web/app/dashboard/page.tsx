//===========================================
// D:\aruna\apps\web\app\dashboard\page.tsx
//===========================================

"use client";

import {
  BarChart3,
  Users,
  TrendingUp,
  Building2,
} from "lucide-react";

import { useDashboardMode } from "@/app/dashboard/DashboardModeContext";
import SummaryCard from "@/components/ui/cards/SummaryCard";

// ============================================
// DASHBOARD PAGE (FINAL • AWARE ADMIN MODE)
// ============================================

export default function DashboardPremium() {
  const { isAdminMode } = useDashboardMode();

  return (
    <div className="w-full pb-10">

      {/* TITLE */}
      <div className="flex items-center justify-between mt-1 mb-5">
        <h1 className="text-xl font-bold bg-gradient-to-r from-teal-500 to-cyan-400 bg-clip-text text-transparent">
          Dashboard Analitik
          {isAdminMode && (
            <span className="ml-2 text-sm font-semibold text-yellow-500">
              (View Only)
            </span>
          )}
        </h1>

        {!isAdminMode && (
          <button className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition">
            Download Report
          </button>
        )}
      </div>

      {/* TOP CARDS — REPLACED WITH SummaryCard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          label="Total Revenue"
          value="Rp 845.125.000"
          icon={TrendingUp}
          accent="blue"
        />

        <SummaryCard
          label="Total Orders"
          value="159.125"
          icon={BarChart3}
          accent="teal"
        />

        <SummaryCard
          label="Active Users"
          value="84.965"
          icon={Users}
          accent="yellow"
        />

        <SummaryCard
          label="Unit Usaha"
          value="12"
          icon={Building2}
          accent="emerald"
        />
      </div>

      {/* ANALYTICS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 p-6 bg-white dark:bg-[#1B2431] rounded-xl shadow border border-gray-200 dark:border-white/5">
          <h2 className="text-xl font-semibold mb-4">Audience Overview</h2>
          <div className="h-56 rounded-lg bg-gradient-to-b from-blue-500/10 to-cyan-500/10 flex items-center justify-center text-gray-400">
            (Area Chart Placeholder)
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-[#1B2431] rounded-xl shadow border border-gray-200 dark:border-white/5">
          <h2 className="text-xl font-semibold mb-4">Last Week</h2>
          <div className="h-56 rounded-lg bg-gradient-to-b from-purple-500/10 to-pink-500/10 flex items-center justify-center text-gray-400">
            (Bar Chart Placeholder)
          </div>
        </div>
      </div>

    </div>
  );
}
