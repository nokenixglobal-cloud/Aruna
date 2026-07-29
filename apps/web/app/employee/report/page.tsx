//====================================================================
// SUPER TITAN PREMIUM 2026 — Employee Report Dashboard (UPGRADE)
// D:\aruna\apps\web\app\employee\report\page.tsx
//====================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  CalendarDays,
  CalendarRange,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type ReportItem = {
  id: string;
  project_name: string;
  report_type: "HARIAN" | "MINGGUAN" | "BULANAN";
  report_date?: string;
  week_start?: string;
  week_end?: string;
  month?: string;
  year?: number;
  actual_progress?: number;
  planned_progress?: number;
  deviation?: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
};

export default function EmployeeReportDashboard() {
  const router = useRouter();
  const [data, setData] = useState<ReportItem[]>([]);

  /* ================= LOAD DATA ================= */
  const loadData = async () => {
    try {
      const res = await fetch(
        `${API}/company-hrd/project-reports`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!res.ok) return;

      const result = await res.json();
      setData(Array.isArray(result) ? result : result?.data ?? []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= SUMMARY ================= */
  const total = data.length;
  const harian = data.filter((d) => d.report_type === "HARIAN").length;
  const mingguan = data.filter((d) => d.report_type === "MINGGUAN").length;
  const bulanan = data.filter((d) => d.report_type === "BULANAN").length;

  const pending = data.filter((d) => d.status === "PENDING").length;
  const approved = data.filter((d) => d.status === "APPROVED").length;
  const rejected = data.filter((d) => d.status === "REJECTED").length;

  /* ================= RENDER ================= */
  return (
    <div className="px-6 pb-24 space-y-8">

      <PageHeader
        title="Laporan Proyek Saya"
        subtitle="Monitoring Harian, Mingguan & Bulanan"
        icon={<ClipboardList size={22} />}
        gradient
        actions={
          <ActionButton
            variant="secondary"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= SUMMARY CARDS ================= */}
      <div className="grid md:grid-cols-6 gap-4">
        <StatCard title="Total" value={total} variant="info" />
        <StatCard title="Harian" value={harian} icon={CalendarDays} />
        <StatCard title="Mingguan" value={mingguan} icon={CalendarRange} />
        <StatCard title="Bulanan" value={bulanan} icon={Calendar} />
        <StatCard title="Pending" value={pending} icon={Clock} variant="warning" />
        <StatCard title="Approved" value={approved} icon={CheckCircle2} variant="success" />
      </div>

      {/* ================= CREATE BUTTONS ================= */}
      <GlassCard className="p-6 flex flex-col md:flex-row gap-4 justify-between">

        <ActionButton
          variant="primary"
          className="flex-1"
          onClick={() => router.push("/employee/report/create-harian")}
        >
          + Buat Laporan Harian
        </ActionButton>

        <ActionButton
          variant="primary"
          className="flex-1"
          onClick={() => router.push("/employee/report/create-mingguan")}
        >
          + Buat Laporan Mingguan
        </ActionButton>

        <ActionButton
          variant="primary"
          className="flex-1"
          onClick={() => router.push("/employee/report/create-bulanan")}
        >
          + Buat Laporan Bulanan
        </ActionButton>

      </GlassCard>

      {/* ================= LIST ================= */}
      <div className="space-y-4">

        {data.length === 0 && (
          <GlassCard className="text-center py-12 text-sm text-slate-500">
            Belum ada laporan.
          </GlassCard>
        )}

        {data.map((item) => (
          <GlassCard
            key={item.id}
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="font-semibold text-lg">
                {item.project_name}
              </p>

              <p className="text-sm text-slate-500">
                {item.report_type === "HARIAN" && item.report_date}
                {item.report_type === "MINGGUAN" &&
                  `${item.week_start} - ${item.week_end}`}
                {item.report_type === "BULANAN" &&
                  `${item.month}/${item.year}`}
              </p>

              <p className="text-sm">
                Progress: {item.actual_progress ?? 0}% 
                {item.deviation !== undefined && (
                  <span className="ml-2">
                    (Deviasi: {item.deviation > 0 ? `+${item.deviation}` : item.deviation}%)
                  </span>
                )}
              </p>
            </div>

            <span
              className={`px-4 py-1 text-xs font-semibold rounded-full
                ${
                  item.status === "APPROVED"
                    ? "bg-emerald-100 text-emerald-700"
                    : item.status === "REJECTED"
                    ? "bg-rose-100 text-rose-700"
                    : "bg-amber-100 text-amber-700"
                }`}
            >
              {item.status}
            </span>
          </GlassCard>
        ))}
      </div>

    </div>
  );
}