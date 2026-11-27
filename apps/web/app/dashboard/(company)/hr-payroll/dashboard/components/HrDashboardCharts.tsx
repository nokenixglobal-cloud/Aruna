"use client";

import { useMemo } from "react";
import { BarChart3, FileClock, UsersRound } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";
import type { HrDashboardData } from "../types/hrDashboard";
import { formatRupiah } from "../utils/hrDashboard";

const statusColors: Record<string, string> = {
  Aktif: "var(--brand-primary)",
  Nonaktif: "#0ea5a4",
  Menunggu: "#f59e0b",
  Ditolak: "#f43f5e",
};

function ManpowerStatusDonut({ data }: { data: HrDashboardData }) {
  const segments = [
    { label: "Aktif", count: data.employees.filter((row) => row.status.toLowerCase() === "approved" && row.employment_status.toLowerCase() === "active").length, color: statusColors.Aktif },
    { label: "Nonaktif", count: data.employees.filter((row) => row.status.toLowerCase() === "approved" && row.employment_status.toLowerCase() !== "active").length, color: statusColors.Nonaktif },
    { label: "Menunggu", count: data.employees.filter((row) => row.status.toLowerCase() === "pending").length, color: statusColors.Menunggu },
    { label: "Ditolak", count: data.employees.filter((row) => row.status.toLowerCase() === "rejected").length, color: statusColors.Ditolak },
  ].filter((segment) => segment.count > 0);
  const total = segments.reduce((sum, segment) => sum + segment.count, 0);
  let offset = 0;

  return (
    <GlassCard className="p-4 sm:p-5">
      <Heading icon={UsersRound} title="Komposisi Manpower" description="Status karyawan dan pengajuan manpower" />
      {total === 0 ? <ChartEmpty loading={data.errors.length === 0} /> : (
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`Total ${total} data manpower`}>
              <circle cx="60" cy="60" r="43" fill="none" stroke="var(--surface-soft)" strokeWidth="14" />
              {segments.map((segment) => {
                const portion = (segment.count / total) * 100;
                const circle = <circle key={segment.label} cx="60" cy="60" r="43" fill="none" stroke={segment.color} strokeWidth="14" strokeDasharray={`${portion} ${100 - portion}`} strokeDashoffset={-offset} pathLength="100" strokeLinecap="butt" />;
                offset += portion;
                return circle;
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums text-[var(--fg)]">{total}</span>
              <span className="text-[10px] text-[var(--text-soft)]">data manpower</span>
            </div>
          </div>
          <div className="w-full max-w-xs space-y-2.5">
            {segments.map((segment, index) => (
              <div key={segment.label} className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} />
                <span className="flex-1 text-[var(--text-soft)]">{segment.label}</span>
                <span className="font-semibold tabular-nums text-[var(--fg)]">{segment.count}</span>
                <span className="w-10 text-right text-[10px] text-[var(--text-soft)]">{Math.round((segment.count / total) * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </GlassCard>
  );
}

function ActivityTrendChart({ data, loading }: { data: HrDashboardData; loading: boolean }) {
  const { requests, mutations } = useMemo(() => {
    const now = new Date();
    const periods = Array.from({ length: 6 }, (_, index) => {
      const month = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        key: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`,
        name: month.toLocaleDateString("id-ID", { month: "short" }),
      };
    });
    const requestCounts = new Map(periods.map((period) => [period.key, 0]));
    const mutationCounts = new Map(periods.map((period) => [period.key, 0]));
    data.requests.forEach((request) => {
      const key = String(request.request_date ?? "").slice(0, 7);
      if (requestCounts.has(key)) requestCounts.set(key, (requestCounts.get(key) ?? 0) + 1);
    });
    data.mutations.forEach((mutation) => {
      const key = String(mutation.created_at ?? "").slice(0, 7);
      if (mutationCounts.has(key)) mutationCounts.set(key, (mutationCounts.get(key) ?? 0) + 1);
    });
    return {
      requests: periods.map((period) => ({ name: period.name, value: requestCounts.get(period.key) ?? 0 })),
      mutations: periods.map((period) => ({ name: period.name, value: mutationCounts.get(period.key) ?? 0 })),
    };
  }, [data.mutations, data.requests]);

  return (
    <GlassCard className="p-4 sm:p-5">
      <Heading icon={FileClock} title="Aktivitas HR" description="Tren pengajuan karyawan dan mutasi dalam 6 bulan terakhir" />
      {loading ? <ChartLoading /> : (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/30 px-2 pt-2">
            <p className="px-2 text-[10px] font-semibold text-[var(--text-soft)]">Pengajuan izin, cuti & lembur</p>
            <LineChartSoft data={requests} dataKey="value" xKey="name" height={170} color="var(--brand-primary)" valueFormatter={(value) => `${value} pengajuan`} />
          </div>
          <div className="min-w-0 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/30 px-2 pt-2">
            <p className="px-2 text-[10px] font-semibold text-[var(--text-soft)]">Mutasi karyawan</p>
            <LineChartSoft data={mutations} dataKey="value" xKey="name" height={170} color="#0ea5a4" valueFormatter={(value) => `${value} mutasi`} />
          </div>
        </div>
      )}
    </GlassCard>
  );
}

function PayrollPlacementChart({ data, loading }: { data: HrDashboardData; loading: boolean }) {
  const locations = useMemo(() => {
    const totals = new Map<string, { amount: number; attendanceDays: number }>();
    data.payroll?.employees.forEach((employee) => {
      const key = employee.placement_name || "Belum ditempatkan";
      const current = totals.get(key) ?? { amount: 0, attendanceDays: 0 };
      totals.set(key, { amount: current.amount + employee.gross_amount, attendanceDays: current.attendanceDays + employee.attendance_days });
    });
    return [...totals.entries()].map(([name, value]) => ({ name, ...value })).sort((a, b) => b.amount - a.amount).slice(0, 6);
  }, [data.payroll]);
  const maximum = Math.max(0, ...locations.map((location) => location.amount));

  return (
    <GlassCard className="p-4 sm:p-5">
      <Heading icon={BarChart3} title="Payroll & Kehadiran per Penempatan" description="Estimasi bruto dan akumulasi hari hadir bulan berjalan" />
      {loading ? <ChartLoading /> : locations.length === 0 ? <ChartEmpty loading={data.errors.length === 0} /> : (
        <div className="space-y-4 pt-1">
          {locations.map((location) => (
            <div key={location.name}>
              <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                <span className="min-w-0"><span className="block truncate font-medium text-[var(--fg)]">{location.name}</span><span className="text-[10px] text-[var(--text-soft)]">{location.attendanceDays} hari hadir</span></span>
                <span className="shrink-0 font-semibold tabular-nums text-[var(--text-soft)]">{formatRupiah(location.amount)}</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-soft)]">
                <div className="h-full rounded-full bg-gradient-to-r from-[var(--brand-primary)] to-[var(--accent)] transition-all" style={{ width: `${maximum ? Math.max(2, (location.amount / maximum) * 100) : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-[10px] text-[var(--text-soft)]">Nilai masih berupa estimasi pratinjau dan belum menjadi payroll final.</p>
    </GlassCard>
  );
}

function ContractStatus({ data, loading }: { data: HrDashboardData; loading: boolean }) {
  const summary = data.contracts;
  const items = [
    { label: "Aktif", value: summary?.active ?? 0, color: "bg-emerald-500" },
    { label: "Terjadwal", value: summary?.scheduled ?? 0, color: "bg-sky-500" },
    { label: "Berakhir", value: summary?.expired ?? 0, color: "bg-rose-500" },
    { label: "Draf", value: summary?.drafts ?? 0, color: "bg-slate-400" },
    { label: "Dihentikan", value: summary?.terminated ?? 0, color: "bg-orange-500" },
  ];
  const total = summary?.total ?? 0;

  return (
    <GlassCard className="p-4 sm:p-5">
      <Heading icon={FileClock} title="Status Kontrak" description="Komposisi kontrak dari modul Kontrak & Dokumen" />
      {loading ? <ChartLoading /> : total === 0 ? <ChartEmpty loading={data.errors.length === 0} /> : (
        <div className="space-y-4">
          <div className="flex h-3 overflow-hidden rounded-full bg-[var(--surface-soft)]">
            {items.map((item) => <div key={item.label} className={`${item.color} transition-all`} style={{ width: `${(item.value / total) * 100}%` }} />)}
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-3">
            {items.map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-xs">
                <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />
                <span className="flex-1 text-[var(--text-soft)]">{item.label}</span>
                <strong className="tabular-nums text-[var(--fg)]">{item.value}</strong>
              </div>
            ))}
          </div>
          <p className="border-t border-[var(--border-soft)] pt-3 text-xs text-[var(--text-soft)]">Total <strong className="text-[var(--fg)]">{total}</strong> kontrak</p>
        </div>
      )}
    </GlassCard>
  );
}

function Heading({ icon: Icon, title, description }: { icon: typeof UsersRound; title: string; description: string }) {
  return (
    <div className="mb-3 flex items-start gap-3">
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Icon size={17} /></span>
      <div className="min-w-0"><h2 className="text-sm font-semibold text-[var(--fg)]">{title}</h2><p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">{description}</p></div>
    </div>
  );
}

function ChartLoading() {
  return <div className="flex h-[225px] animate-pulse items-end gap-3 rounded-xl bg-[var(--surface-soft)]/50 px-6 py-5"><div className="h-1/3 flex-1 rounded-t-lg bg-[var(--border-soft)]" /><div className="h-2/3 flex-1 rounded-t-lg bg-[var(--border-soft)]" /><div className="h-1/2 flex-1 rounded-t-lg bg-[var(--border-soft)]" /><div className="h-full flex-1 rounded-t-lg bg-[var(--border-soft)]" /><div className="h-3/4 flex-1 rounded-t-lg bg-[var(--border-soft)]" /></div>;
}

function ChartEmpty({ loading }: { loading: boolean }) {
  return <div className="flex h-[205px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-soft)] text-center">
    <BarChart3 size={22} className="text-[var(--text-soft)]" />
    <p className="mt-2 text-xs font-medium text-[var(--fg)]">{loading ? "Belum ada data untuk grafik" : "Grafik belum dapat dimuat"}</p>
    <p className="mt-1 max-w-xs px-4 text-[10px] text-[var(--text-soft)]">Grafik akan terisi saat data tersedia di modul HR terkait.</p>
  </div>;
}

export function HrDashboardCharts({ data, loading, period }: { data: HrDashboardData; loading: boolean; period: string }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <div><h2 className="text-sm font-semibold text-[var(--fg)]">Analitik HR</h2><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Visualisasi mengikuti data yang tersedia di modul terkait.</p></div>
        <span className="shrink-0 rounded-lg bg-[var(--surface-soft)] px-2.5 py-1 text-[10px] font-semibold text-[var(--text-soft)]">{period}</span>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ManpowerStatusDonut data={data} />
        <ActivityTrendChart data={data} loading={loading} />
        <PayrollPlacementChart data={data} loading={loading} />
        <ContractStatus data={data} loading={loading} />
      </div>
    </section>
  );
}
