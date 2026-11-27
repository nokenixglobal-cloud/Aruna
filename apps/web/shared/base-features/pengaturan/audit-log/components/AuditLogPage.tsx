//==============================================================================
//apps\web\shared\base-features\pengaturan\audit-log\components\AuditLogPage.tsx
//==============================================================================
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowLeft, ClipboardList, Clock3, Filter, ShieldAlert, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import SearchInput from "@/components/ui/forms/SearchInput";
import DatePicker from "@/components/ui/forms/DatePicker";
import ActionButton from "@/components/ui/buttons/ActionButton";
import { useAuditLogs } from "../hooks/useAuditLogs";
import type { AuditLogEntry, AuditLogMode } from "../types/audit-log.types";
import { formatAuditTimestamp } from "../utils/audit-log.format";

export default function AuditLogPage({ mode, contextId, backHref, access = "allowed" }: { mode: AuditLogMode; contextId?: string; backHref?: string; access?: "checking" | "allowed" | "denied" | "error" }) {
  const router = useRouter();
  const { filters, setFilter, result, loading, error } = useAuditLogs(mode, contextId);
  const [keyword, setKeyword] = useState("");
  useEffect(() => {
    const normalized = keyword.trim();
    if (normalized === (filters.keyword ?? "")) return;
    const timeout = window.setTimeout(() => setFilter("keyword", normalized || undefined), 350);
    return () => window.clearTimeout(timeout);
  }, [filters.keyword, keyword, setFilter]);

  const title = mode === "SYSTEM" ? "Audit Log Admin" : mode === "COMPANY" ? "Audit Log Company" : "Audit Log Tenant";
  const columns: DataTableColumn<AuditLogEntry>[] = [
    { key: "occurred_at", label: "Waktu", width: 170, headerClassName: "!pl-5 sm:!pl-6", cellClassName: "!pl-5 sm:!pl-6", render: (row) => <span className="text-xs">{formatAuditTimestamp(row.occurred_at)}</span> },
    { key: "actor_name", label: "Pengguna", width: 180, render: (row) => <span className="font-semibold">{row.actor_name || "Pengguna"}</span> },
    { key: "action", label: "Aksi", width: 100, render: (row) => <span className="rounded-lg bg-[var(--brand-primary-soft)] px-2 py-1 text-[10px] font-bold text-[var(--primary)]">{row.action}</span> },
    { key: "route", label: "Modul / Endpoint", render: (row) => <span className="block truncate font-mono text-[11px]" title={row.route}>{row.route}</span> },
    ...(mode === "SYSTEM" ? [{ key: "region", label: "Cakupan", width: 170, render: (row: AuditLogEntry) => <span className="text-xs">{[row.kabupaten_name, row.province_name].filter(Boolean).join(" · ") || (row.scope_level === "GLOBAL" ? "Global" : "—")}</span> } as DataTableColumn<AuditLogEntry>] : []),
    { key: "http_status", label: "Hasil", align: "center", width: 80, headerClassName: "!pr-5 sm:!pr-6", cellClassName: "!pr-5 sm:!pr-6", render: (row) => <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${Number(row.http_status) < 400 ? "bg-[var(--success)]/10 text-[var(--success)]" : "bg-[var(--danger)]/10 text-[var(--danger)]"}`}>{row.http_status}</span> },
  ];
  const total = result?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / (result?.limit || 25)));

  return <div className="space-y-6">
    <PageHeader title={title} subtitle={mode === "SYSTEM" ? "Jejak aktivitas administrator sesuai cakupan akses." : "Jejak aktivitas pengguna pada bisnis ini."} icon={Activity} actions={<ActionButton variant="outline" size="sm" icon={ArrowLeft} onClick={() => backHref ? router.push(backHref) : router.back()}>Kembali</ActionButton>} />
    <div className="grid gap-3 sm:grid-cols-3">
      <SummaryCard icon={<ClipboardList size={20} />} title="Aktivitas tercatat" value={loading ? "…" : total.toLocaleString("id-ID")} description="Mengikuti filter dan cakupan akses" tone="info" variant="glass" />
      <SummaryCard icon={<ShieldCheck size={20} />} title="Berhasil" value={loading ? "…" : (result?.summary.successful ?? 0).toLocaleString("id-ID")} description="Aksi dengan respons sukses" tone="success" variant="glass" />
      <SummaryCard icon={<ShieldAlert size={20} />} title="Perlu ditinjau" value={loading ? "…" : (result?.summary.needs_review ?? 0).toLocaleString("id-ID")} description="Aksi gagal atau ditolak sistem" tone="warning" variant="glass" />
    </div>
    {access !== "allowed" ? <GlassCard mode="glass" className="p-5 text-center text-sm text-[var(--text-soft)]">{access === "checking" ? "Memeriksa hak akses…" : "Role Anda belum memiliki izin baca Audit Log Admin."}</GlassCard> : <>
      <GlassCard mode="glass" className="p-4 sm:p-5">
        <div className="mb-4 flex items-start gap-3"><span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Filter size={17} /></span><div><h2 className="text-sm font-bold text-[var(--fg)]">Filter aktivitas</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Hasil diperbarui otomatis sesuai kata kunci dan rentang tanggal.</p></div></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[5fr_2fr_2fr] lg:items-end"><SearchInput label="Cari aktivitas" placeholder="Nama pengguna, aksi, atau route" value={keyword} onChange={setKeyword} onClear={() => setKeyword("")} /><DatePicker label="Dari tanggal" value={filters.from ?? ""} onChange={(value) => setFilter("from", value || undefined)} /><DatePicker label="Sampai tanggal" value={filters.to ?? ""} onChange={(value) => setFilter("to", value || undefined)} /></div>
      </GlassCard>
      {error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/10 px-4 py-3 text-sm text-[var(--danger)]">{error}</div>}
      <DataTable columns={columns} data={result?.data ?? []} getRowKey={(row) => row.id} loading={loading} minWidth={mode === "SYSTEM" ? 1050 : 900} emptyText="Belum ada aktivitas yang tercatat pada cakupan ini." headerVariant="theme" stickyHeader footer={total > 25 ? <tr><td colSpan={columns.length} className="border-t border-[var(--border-soft)] px-3 py-2"><div className="flex items-center justify-between gap-3 text-xs text-[var(--text-soft)]"><span>Halaman {filters.page} dari {pageCount} · {total.toLocaleString("id-ID")} aktivitas</span><div className="flex gap-2"><ActionButton size="xs" variant="outline" disabled={filters.page <= 1 || loading} onClick={() => setFilter("page", filters.page - 1)}>‹</ActionButton><ActionButton size="xs" variant="outline" disabled={filters.page >= pageCount || loading} onClick={() => setFilter("page", filters.page + 1)}>›</ActionButton></div></div></td></tr> : undefined} />
      {!result?.data.length && !loading && !error && total === 0 && <p className="flex items-center gap-2 text-[11px] text-[var(--text-soft)]"><Clock3 size={14} /> Aktivitas akan muncul setelah migrasi audit log diterapkan dan aksi dilakukan.</p>}
    </>}
  </div>;
}
