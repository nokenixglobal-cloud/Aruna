"use client";

import {
  RefreshCw,
  Users,
} from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import { useHrDashboard } from "../hooks/useHrDashboard";
import { HrDashboardSummary } from "../components/HrDashboardSummary";
import { HrDashboardInsights } from "../components/HrDashboardInsights";
import { HrDashboardCharts } from "../components/HrDashboardCharts";
import { formatPayrollPeriod, summarizeDashboard } from "../utils/hrDashboard";

export function HrPayrollDashboard() {
  const { data, loading, refreshing, period, refresh } = useHrDashboard();
  const summary = summarizeDashboard(data);
  const allSourcesFailed = !loading && data.errors.length === 5;

  return (
    <main className="space-y-5 px-2 pb-24 text-[var(--fg)] sm:px-4">
      <PageHeader
        title="HR & Payroll"
        subtitle="Pantau tenaga kerja, aktivitas, kehadiran, payroll, dan kontrak dalam satu tampilan."
        icon={Users}
        className="mt-5"
        actions={(
          <button type="button" onClick={refresh} disabled={refreshing} aria-label="Muat ulang ringkasan HR" className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--card)] text-[var(--text-soft)] transition hover:text-[var(--brand-primary)] disabled:opacity-60">
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          </button>
        )}
      />

      {data.errors.length > 0 && (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 text-xs text-[var(--text-soft)]">
          Sebagian ringkasan belum dapat dimuat: {data.errors.join(" · ")}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)]/35 px-3.5 py-2.5 text-xs text-[var(--text-soft)]">
        <span>Ringkasan payroll <strong className="font-semibold text-[var(--fg)]">{formatPayrollPeriod(period)}</strong> · {summary.attendanceDays} hari kehadiran</span>
        {data.payroll && <span>{data.payroll.ready_count} dari {data.payroll.employee_count} karyawan siap dihitung</span>}
      </div>

      <HrDashboardSummary summary={summary} loading={loading} />

      <HrDashboardCharts data={data} loading={loading} period={period} />

      {allSourcesFailed ? (
        <EmptyState title="Ringkasan HR belum dapat dimuat" description="Periksa koneksi API atau akses Company, lalu muat ulang data." actionLabel="Muat ulang" onAction={refresh} variant="compact" />
      ) : (
        <HrDashboardInsights data={data} />
      )}

      {!loading && data.employees.length === 0 && data.requests.length === 0 && data.mutations.length === 0 && data.payroll == null && data.contracts == null && !allSourcesFailed && (
        <div className="rounded-xl border border-dashed border-[var(--border-soft)] px-4 py-3 text-center text-xs text-[var(--text-soft)]">
          Belum ada ringkasan HR untuk ditampilkan. Data akan muncul setelah modul terkait memiliki catatan.
        </div>
      )}
    </main>
  );
}
