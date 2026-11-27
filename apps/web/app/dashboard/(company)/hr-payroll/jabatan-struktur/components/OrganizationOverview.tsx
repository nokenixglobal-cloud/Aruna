"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BriefcaseBusiness, Building2, CheckCircle2, GitBranch, Layers3, RefreshCw, UsersRound } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";
import { useOrganizationOverview } from "../hooks/useOrganizationOverview";
import type { JobUsageSummary, PlacementSummary } from "../types";
import { countOrganizationStatuses, summarizeJobUsage, summarizePlacements } from "../utils/organizationOverview";

export default function OrganizationOverview() {
  const router = useRouter();
  const { data, loading, refreshing, error, refresh } = useOrganizationOverview();

  const stats = useMemo(() => data ? countOrganizationStatuses(data) : null, [data]);
  const placements = useMemo(() => data ? summarizePlacements(data) : [], [data]);
  const jobs = useMemo(() => data ? summarizeJobUsage(data) : [], [data]);

  const placementColumns: DataTableColumn<PlacementSummary>[] = [
    {
      key: "placement",
      label: "Penempatan",
      width: "42%",
      render: (row) => <div className="flex min-w-0 items-center gap-2.5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Building2 size={15} /></span><span className="min-w-0"><span className="block truncate text-xs font-semibold text-[var(--fg)]">{row.name}</span><span className="block text-[10px] text-[var(--text-soft)]">{row.kind}</span></span></div>,
    },
    { key: "positionCount", label: "Posisi", width: "14%", align: "center", render: (row) => <span className="font-semibold">{row.positionCount}</span> },
    { key: "approvedCount", label: "Disetujui", width: "15%", align: "center", render: (row) => <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{row.approvedCount}</span> },
    { key: "pendingCount", label: "Menunggu", width: "15%", align: "center", render: (row) => <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{row.pendingCount}</span> },
    { key: "rejectedCount", label: "Ditolak", width: "14%", align: "center", render: (row) => <span className="text-xs font-semibold text-red-600 dark:text-red-400">{row.rejectedCount}</span> },
  ];

  const jobColumns: DataTableColumn<JobUsageSummary>[] = [
    { key: "name", label: "Nama Jabatan", width: "48%", render: (row) => <span className="text-xs font-semibold">{row.name}</span> },
    { key: "placementCount", label: "Penempatan", width: "22%", align: "center", render: (row) => <span className="text-xs font-medium">{row.placementCount}</span> },
    { key: "approvalStatus", label: "Status", width: "30%", render: (row) => <StatusPill status={row.approvalStatus || (row.active ? "active" : "inactive")} size="xs" /> },
  ];

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5 px-3 pb-10 pt-2 text-[var(--fg)] sm:px-5">
      <PageHeader
        title="Jabatan & Struktur"
        subtitle="Pantau ketersediaan jabatan dan distribusi posisi kerja di kantor pusat serta unit usaha."
        icon={GitBranch}
        className="mt-3"
        actions={<ActionButton variant="outline" size="sm" icon={RefreshCw} onClick={refresh} loading={refreshing}>Muat Ulang</ActionButton>}
      />

      <section aria-label="Ringkasan jabatan dan struktur" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard icon={BriefcaseBusiness} title="Master Jabatan" value={loading ? "—" : stats?.jobs ?? 0} description="Seluruh referensi jabatan" accent="primary" />
        <SummaryCard icon={Layers3} title="Posisi Terstruktur" value={loading ? "—" : stats?.positions ?? 0} description="Total penempatan jabatan" accent="blue" />
        <SummaryCard icon={CheckCircle2} title="Disetujui" value={loading ? "—" : stats?.approved ?? 0} description="Posisi berstatus disetujui" accent="emerald" tone="success" />
        <SummaryCard icon={UsersRound} title="Menunggu Approval" value={loading ? "—" : stats?.pending ?? 0} description="Penempatan yang perlu ditinjau" accent="amber" tone="warning" />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/70 px-4 py-3">
        <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><GitBranch size={16} /></span><div><h2 className="text-sm font-bold">Ikhtisar Organisasi</h2><p className="text-[11px] text-[var(--text-soft)]">Periksa pemetaan jabatan sebelum mengelola detailnya.</p></div></div>
        <div className="flex flex-wrap gap-2">
          <ActionButton size="sm" variant="outline" icon={BriefcaseBusiness} onClick={() => router.push("/dashboard/hr-payroll/jabatan-struktur/jabatan")}>Master Jabatan</ActionButton>
          <ActionButton size="sm" icon={ArrowRight} onClick={() => router.push("/dashboard/hr-payroll/jabatan-struktur/struktur")}>Struktur Organisasi</ActionButton>
        </div>
      </div>

      {error ? (
        <EmptyState title="Ringkasan organisasi belum dapat dimuat" description={error} action={<ActionButton size="sm" icon={RefreshCw} onClick={refresh}>Coba Lagi</ActionButton>} />
      ) : loading ? (
        <GlassCard className="p-7 text-center text-sm text-[var(--text-soft)]">Memuat data jabatan dan struktur organisasi…</GlassCard>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <GlassCard className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Sebaran Posisi per Penempatan</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Jumlah posisi dan status pengajuannya di setiap area.</p></div><Building2 size={18} className="text-[var(--brand-primary)]" /></div>
            {placements.length ? <DataTable columns={placementColumns} data={placements} getRowKey={(row) => row.id} minWidth={560} /> : <EmptyState title="Belum ada penempatan" description="Tambahkan posisi jabatan melalui Struktur Organisasi." action={<ActionButton size="sm" onClick={() => router.push("/dashboard/hr-payroll/jabatan-struktur/struktur")}>Atur Struktur</ActionButton>} variant="compact" />}
          </GlassCard>

          <GlassCard className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-bold">Master Jabatan & Pemakaian</h2><p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Lihat jabatan yang sudah dipetakan ke struktur.</p></div><BriefcaseBusiness size={18} className="text-[var(--brand-primary)]" /></div>
            {jobs.length ? <DataTable columns={jobColumns} data={jobs} getRowKey={(row) => row.id} minWidth={380} /> : <EmptyState title="Master jabatan masih kosong" description="Buat jabatan terlebih dahulu sebelum menyusun struktur organisasi." action={<ActionButton size="sm" onClick={() => router.push("/dashboard/hr-payroll/jabatan-struktur/jabatan")}>Tambah Jabatan</ActionButton>} variant="compact" />}
            {jobs.some((job) => job.active && job.placementCount === 0) && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[11px] leading-5 text-[var(--text-soft)]">Ada jabatan aktif yang belum ditempatkan di struktur. Periksa kembali pemetaan jabatan dan unit kerja.</p>}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
