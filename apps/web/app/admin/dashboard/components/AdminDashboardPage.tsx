//==============================================================
//apps\web\app\admin\dashboard\components\AdminDashboardPage.tsx
//==============================================================
"use client";

import Link from "next/link";
import { AlertTriangle, Building2, Clock3, RefreshCw, ShieldCheck, Store, Users, Wallet } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import BarChartUsage from "@/components/ui/charts/BarChartUsage";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";
import LollipopChartUsage from "@/components/ui/charts/LollipopChartUsage";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import DashboardScopePanel from "./DashboardScopePanel";
import { useAdminDashboard } from "../hooks/useAdminDashboard";
import { formatDashboardCurrency, formatDashboardMonth, formatDashboardNumber, formatDashboardUpdatedAt } from "../utils/admin-dashboard.format";

function DashboardSkeleton() {
  return <div className="space-y-6 animate-pulse"><div className="h-28 rounded-3xl bg-[var(--surface-soft)]" /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 rounded-2xl bg-[var(--surface-soft)]" />)}</div><div className="grid gap-5 xl:grid-cols-2"><div className="h-80 rounded-3xl bg-[var(--surface-soft)] xl:col-span-2" /><div className="h-72 rounded-3xl bg-[var(--surface-soft)]" /><div className="h-72 rounded-3xl bg-[var(--surface-soft)]" /></div></div>;
}

function ChartHeading({ title, description }: { title: string; description: string }) {
  return <div className="mb-4"><h2 className="text-base font-bold text-[var(--fg)]">{title}</h2><p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">{description}</p></div>;
}

export default function AdminDashboardPage() {
  const { data, loading, error, reload, filters, setFilters } = useAdminDashboard();

  if (loading && !data) return <div className="space-y-6 px-1 pb-10"><DashboardSkeleton /></div>;
  if (error && !data) return <div className="px-1 pb-10"><EmptyState title="Dashboard belum dapat dimuat" description={error} icon={<AlertTriangle size={28} />} actionLabel="Coba lagi" onAction={() => void reload()} /></div>;
  if (!data) return null;

  const isSuperAdmin = data.context.is_super_admin;
  const scopeDescription = data.context.scope_level === "KABUPATEN"
    ? `${data.context.kabupaten_name || "Kabupaten/Kota"}, ${data.context.provinsi_name || "Provinsi"}`
    : data.context.scope_level === "PROVINCE"
      ? data.context.provinsi_name || "Wilayah Provinsi"
      : "Seluruh wilayah Aruna";
  const revenueData = data.revenue_trend.map((item) => ({ label: formatDashboardMonth(item.month), value: Number(item.amount) || 0 }));
  const userData = data.user_trend.map((item) => ({ name: formatDashboardMonth(item.month), value: Number(item.total) || 0 }));
  const companyTypeData = data.company_types.map((item) => ({ nama: item.name, total: Number(item.total) || 0 }));
  const businessFieldData = data.business_fields.map((item) => ({ nama: item.name, total: Number(item.total) || 0 }));

  return (
    <div className="space-y-6 px-1 pb-12">
      <PageHeader
        title="Dashboard Administrasi"
        subtitle={isSuperAdmin
          ? "Pantau pertumbuhan, onboarding, dan kesehatan layanan Aruna."
          : `Ringkasan operasional sesuai wilayah penugasan: ${scopeDescription}.`}
        icon={ShieldCheck}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden text-[11px] text-[var(--text-soft)] lg:block">Diperbarui {formatDashboardUpdatedAt(data.generated_at)}</span>
            {data.onboarding.waiting_total > 0 && <Link href="/admin/approvals" className="inline-flex h-9 items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 text-xs font-bold text-amber-800 dark:text-amber-200"><Clock3 size={14} />{formatDashboardNumber(data.onboarding.waiting_total)} perlu ditinjau</Link>}
            <ActionButton variant="outline" size="sm" icon={<RefreshCw size={15} />} onClick={() => void reload()} loading={loading}>Perbarui</ActionButton>
          </div>
        }
      />

      <DashboardScopePanel context={data.context} filters={filters} onFiltersChange={setFilters} />

      {error && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><span className="flex-1">Data mungkin belum sepenuhnya terbaru. {error}</span><button type="button" onClick={() => void reload()} className="font-semibold underline">Muat ulang</button></div>}

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div><h2 className="text-base font-bold text-[var(--fg)]">Ikhtisar {isSuperAdmin ? "Sistem" : "Wilayah"}</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Empat indikator utama pada cakupan yang dipilih.</p></div>
          <span className="rounded-full border border-[var(--border-soft)] bg-[var(--card)] px-3 py-1 text-[10px] font-semibold tracking-wide text-[var(--text-soft)]">DATA TERKINI</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard icon={Users} title="Total Pengguna" value={formatDashboardNumber(data.users.total)} description={`${formatDashboardNumber(data.users.active)} aktif · ${formatDashboardNumber(data.users.inactive)} nonaktif`} tone="info" />
          <SummaryCard icon={Store} title="Tenant Aktif" value={formatDashboardNumber(data.businesses.active_tenants)} description={`${formatDashboardNumber(data.businesses.tenants)} tenant terdaftar`} tone="success" />
          <SummaryCard icon={Building2} title="Company Aktif" value={formatDashboardNumber(data.businesses.active_companies)} description={`${formatDashboardNumber(data.businesses.companies)} company · ${formatDashboardNumber(data.businesses.units)} unit usaha`} tone="info" />
          {isSuperAdmin
            ? <SummaryCard icon={Wallet} title="Penerimaan Bulan Ini" value={formatDashboardCurrency(data.billing.receipts_this_month)} description={`${formatDashboardNumber(data.billing.receipt_count)} transaksi tercatat`} tone="success" />
            : <SummaryCard icon={Clock3} title="Menunggu Verifikasi" value={formatDashboardNumber(data.onboarding.waiting_total)} description={`${formatDashboardNumber(data.onboarding.company_verification)} company · ${formatDashboardNumber(data.onboarding.tenant_verification)} tenant`} tone="warning" />}
        </div>
      </section>

      <GlassCard className="!rounded-3xl !p-5 sm:!p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <ChartHeading title="Antrean onboarding" description={isSuperAdmin ? "Pemisahan verifikasi dokumen dan aktivasi setelah pembayaran." : "Pengajuan verifikasi dokumen yang berada dalam cakupan wilayah Anda."} />
          {data.onboarding.waiting_total > 0 && <Link href="/admin/approvals" className="text-xs font-bold text-[var(--brand-primary)] hover:underline">Buka antrean approval →</Link>}
        </div>
        <div className={`grid gap-3 ${isSuperAdmin ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2"}`}>
          <OnboardingMetric label="Verifikasi Company" value={data.onboarding.company_verification} />
          {isSuperAdmin && <OnboardingMetric label="Aktivasi Company" value={data.onboarding.company_activation} />}
          <OnboardingMetric label="Verifikasi Tenant" value={data.onboarding.tenant_verification} />
          {isSuperAdmin && <OnboardingMetric label="Aktivasi Tenant" value={data.onboarding.tenant_activation} />}
        </div>
      </GlassCard>

      {isSuperAdmin && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-4 py-3 text-xs text-[var(--text-soft)]">
          <span><strong className="text-[var(--fg)]">Invoice belum lunas:</strong> {formatDashboardNumber(data.billing.unpaid_invoices)}</span>
          <span><strong className="text-[var(--fg)]">Nilai tagihan terbuka:</strong> {formatDashboardCurrency(data.billing.outstanding_amount)}</span>
          <span><strong className="text-[var(--fg)]">Total penerimaan tercatat:</strong> {formatDashboardCurrency(data.billing.receipts_total)}</span>
          <span><strong className="text-[var(--fg)]">Unit aktif:</strong> {formatDashboardNumber(data.businesses.active_units)}</span>
        </div>
      )}
      {!isSuperAdmin && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-4 py-3 text-xs text-[var(--text-soft)]">
          <span><strong className="text-[var(--fg)]">Unit Usaha aktif:</strong> {formatDashboardNumber(data.businesses.active_units)}</span>
          <span><strong className="text-[var(--fg)]">Pengguna menunggu persetujuan:</strong> {formatDashboardNumber(data.users.awaiting_approval)}</span>
          <span>Data kas dan invoice sistem hanya tersedia pada dashboard Super Admin.</span>
        </div>
      )}

      <section className="grid gap-5 xl:grid-cols-2">
        {data.context.financial_visible && <div className="xl:col-span-2"><RevenueChart data={revenueData} title="Tren Penerimaan Sistem" description="Nilai kas masuk bulanan pada cakupan yang dipilih." loading={loading} currency unitLabel="Bulan" /></div>}
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><ChartHeading title="Pertumbuhan Pengguna" description="Akun baru per bulan dalam enam bulan terakhir, menurut wilayah profil pengguna." /><LineChartSoft data={userData} dataKey="value" xKey="name" height={280} valueFormatter={(value) => `${formatDashboardNumber(value)} pengguna`} /></GlassCard>
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6"><ChartHeading title="Bentuk Badan Usaha" description="Komposisi Company pada cakupan dashboard." /><BarChartUsage data={companyTypeData} unitLabel="company" height={300} /></GlassCard>
        <GlassCard className="!rounded-3xl !p-5 sm:!p-6 xl:col-span-2"><ChartHeading title="Bidang Usaha Unit" description="Bidang usaha yang dipakai Unit Usaha aktif pada cakupan dashboard." /><LollipopChartUsage data={businessFieldData} unitLabel="unit" height={320} /></GlassCard>
      </section>
    </div>
  );
}

function OnboardingMetric({ label, value }: { label: string; value: number }) {
  return <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 px-4 py-3">
    <span className="text-xs font-medium text-[var(--text-soft)]">{label}</span>
    <span className="text-lg font-bold tabular-nums text-[var(--fg)]">{formatDashboardNumber(value)}</span>
  </div>;
}
