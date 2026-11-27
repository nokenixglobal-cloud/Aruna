"use client";

import { useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Banknote, CalendarDays, Eye, Plus, Search, Wallet } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import EmptyState from "@/components/ui/common/EmptyState";
import StatusPill from "@/components/ui/common/StatusPill";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TextInput from "@/components/ui/forms/TextInput";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import BaseModal from "@/components/modals/BaseModal";
import ActionButton from "@/components/ui/buttons/ActionButton";
import AdminGuard from "../../../adminGuard";
import { createSystemManualLedgerEntry, getSystemLedgerEntry } from "../services/cash-ledger.service";
import { useCashLedger } from "../hooks/useCashLedger";
import type { CreateManualLedgerEntryInput, SystemLedgerEntry } from "../types/cash-ledger.types";
import { cashDirectionLabel, cashSourceLabel, formatCashLedgerDate, formatCashLedgerMoney, formatCashLedgerNumber } from "../utils/cash-ledger.format";
import SystemLedgerTable from "./SystemLedgerTable";
import ManualMutationDrawer from "./ManualMutationDrawer";

export default function SystemCashLedgerPage() {
  const data = useCashLedger();
  const [selected, setSelected] = useState<SystemLedgerEntry | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [manualMutationOpen, setManualMutationOpen] = useState(false);
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api").replace(/\/api\/?$/, "");

  const openDetail = async (row: SystemLedgerEntry) => {
    setSelected(row);
    setDetailError("");
    setDetailLoading(true);
    try { setSelected(await getSystemLedgerEntry(row.id)); }
    catch (cause) { setDetailError(cause instanceof Error ? cause.message : "Detail mutasi gagal dimuat."); }
    finally { setDetailLoading(false); }
  };

  const saveManualMutation = async (input: CreateManualLedgerEntryInput) => {
    await createSystemManualLedgerEntry(input);
    if (data.page === 1) await data.reload();
    else data.setPage(1);
  };

  const accountColumns: DataTableColumn<(typeof data.accounts)[number]>[] = useMemo(() => [
    { key: "account_name", label: "Akun Kas / Bank", width: 230, headerClassName: "pl-5", cellClassName: "pl-5", render: (row) => {
      const logoPath = row.bank_logo ?? row.bankLogo;
      const logoUrl = logoPath ? (/^https?:\/\//i.test(logoPath) ? logoPath : `${apiBase}${logoPath.startsWith("/") ? "" : "/"}${logoPath}`) : "";
      const primaryName = row.bank_name || row.account_name || "Akun kas/bank";
      const secondaryName = row.bank_name && row.account_name && row.bank_name !== row.account_name ? row.account_name : [row.account_code, row.account_type].filter(Boolean).join(" · ");
      return <div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--primary)]">{logoUrl ? <img src={logoUrl} alt={row.bank_name || row.account_name || "Logo bank"} className="h-full w-full object-contain p-1.5" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <Banknote size={18} />}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold text-[var(--fg)]">{primaryName}</span><span className="mt-1 block truncate text-[10px] text-[var(--text-soft)]">{secondaryName || "—"}</span></span></div>;
    } },
    { key: "account_number", label: "Nomor Rekening", width: 180, render: (row) => <span className="whitespace-nowrap text-xs text-[var(--text-soft)]">{String(row.account_number ?? row.accountNumber ?? row.bank_account_number ?? row.bank_account ?? "").trim() || "—"}</span> },
    { key: "is_active", label: "Status", width: 115, align: "center", render: (row) => <StatusPill status={row.is_active ? "success" : "inactive"} size="xs" variant="soft" /> },
    { key: "total_in", label: "Total Masuk (Rp)", width: 160, align: "right", headerClassName: "pr-5", cellClassName: "pr-5", render: (row) => <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-emerald-600">{formatCashLedgerNumber(row.total_in)}</span> },
    { key: "total_out", label: "Total Keluar (Rp)", width: 160, align: "right", headerClassName: "pr-5", cellClassName: "pr-5", render: (row) => <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-[var(--fg)]">{formatCashLedgerNumber(row.total_out)}</span> },
    { key: "balance", label: "Saldo Terkini (Rp)", width: 170, align: "right", headerClassName: "pr-6", cellClassName: "pr-6", render: (row) => <span className="whitespace-nowrap text-sm font-bold tabular-nums text-[var(--fg)]">{formatCashLedgerNumber(row.balance)}</span> },
  ], [apiBase]);

  const detailColumns: DataTableColumn<{ label: string; value: string }>[] = useMemo(() => [
    { key: "label", label: "Informasi", width: 170, cellClassName: "text-xs font-medium text-[var(--text-soft)]" },
    { key: "value", label: "Rincian", render: (row) => <span className="break-words text-xs font-semibold text-[var(--fg)]">{row.value}</span> },
  ], []);
  const detailRows = selected ? [
    { label: "Tanggal posting", value: formatCashLedgerDate(selected.posting_date || selected.created_at) },
    { label: "Akun kas / bank", value: [selected.account_name, selected.account_code].filter(Boolean).join(" · ") || "Belum tercatat" },
    { label: "Arah mutasi", value: cashDirectionLabel(selected.direction) },
    { label: "Nominal masuk", value: formatCashLedgerMoney(selected.amount_in, selected.currency_code || "IDR") },
    { label: "Nominal keluar", value: formatCashLedgerMoney(selected.amount_out, selected.currency_code || "IDR") },
    { label: "Sumber", value: cashSourceLabel(selected.source_type) },
    { label: "Referensi", value: selected.source_reference || "Tanpa referensi" },
    { label: "Keterangan", value: selected.description || "Belum ada keterangan" },
    { label: "Dicatat oleh", value: selected.recorded_by || "System" },
    { label: "Waktu pencatatan", value: formatCashLedgerDate(selected.created_at) },
  ] : [];

  return <AdminGuard><div className="space-y-6">
    <PageHeader title="Mutasi Kas & Bank" subtitle="Pantau saldo terkini serta riwayat uang masuk dan keluar dari rekening operasional Aruna." icon={ArrowLeftRight} />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard icon={Wallet} title="Saldo Seluruh Akun" value={formatCashLedgerMoney(data.accountSummary.total_balance)} description={`${data.accountSummary.active_count} akun aktif dari ${data.accountSummary.account_count} akun`} tone="info" />
      <SummaryCard icon={ArrowDownLeft} title="Total Uang Masuk" value={formatCashLedgerMoney(data.summary.amount_in)} description="Sesuai filter mutasi" tone="success" />
      <SummaryCard icon={ArrowUpRight} title="Total Uang Keluar" value={formatCashLedgerMoney(data.summary.amount_out)} description="Sesuai filter mutasi" tone="warning" />
      <SummaryCard icon={Activity} title="Jumlah Mutasi" value={data.summary.entry_count.toLocaleString("id-ID")} description="Catatan kas/bank sesuai filter" />
    </div>

    <section className="space-y-3">
      <div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><Wallet size={18} className="text-[var(--primary)]" />Saldo per Akun</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Saldo dihitung dari akumulasi uang masuk dikurangi uang keluar pada buku kas.</p></div>
      {data.accounts.length || data.loading ? <DataTable columns={accountColumns} data={data.accounts} loading={data.loading} getRowKey={(row) => row.id} minWidth={950} emptyText="Belum ada akun kas atau rekening System." /> : <EmptyState variant="dashed" title="Belum ada akun kas atau rekening" description="Tambahkan rekening System dari menu Kas & Rekening untuk mulai mencatat mutasi." />}
    </section>

    <GlassCard className="!rounded-3xl !p-4 sm:!p-5"><div className="grid gap-3 md:grid-cols-[minmax(230px,1fr)_210px_185px_160px_160px] md:items-end">
      <TextInput label="Cari mutasi" value={data.filters.search} onChange={(value) => data.setFilters((prev) => ({ ...prev, search: value }))} placeholder="Referensi, keterangan, akun..." iconLeft={<Search size={16} />} />
      <SearchableSelect label="Akun kas / bank" value={data.filters.accountId} onChange={(value) => data.setFilters((prev) => ({ ...prev, accountId: value }))} options={[{ value: "ALL", label: "Semua akun" }, ...data.accounts.map((account) => ({ value: account.id, label: account.account_name }))]} placeholder="Pilih akun" icon={<Banknote size={16} />} />
      <SearchableSelect label="Arah mutasi" value={data.filters.direction} onChange={(value) => data.setFilters((prev) => ({ ...prev, direction: value }))} options={[{ value: "ALL", label: "Masuk & keluar" }, { value: "IN", label: "Uang masuk" }, { value: "OUT", label: "Uang keluar" }]} placeholder="Pilih arah" icon={<ArrowLeftRight size={16} />} />
      <label className="block text-xs font-semibold text-[var(--text-soft)]">Dari tanggal<input type="date" value={data.filters.dateFrom} max={data.filters.dateTo || undefined} onChange={(event) => data.setFilters((prev) => ({ ...prev, dateFrom: event.target.value }))} className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--primary)]" /></label>
      <label className="block text-xs font-semibold text-[var(--text-soft)]">Sampai tanggal<input type="date" value={data.filters.dateTo} min={data.filters.dateFrom || undefined} onChange={(event) => data.setFilters((prev) => ({ ...prev, dateTo: event.target.value }))} className="mt-1.5 h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--card)] px-3 text-sm text-[var(--fg)] outline-none focus:border-[var(--primary)]" /></label>
    </div></GlassCard>

    {data.error && <div role="alert" className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-700 dark:text-red-200"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><div className="flex-1"><p className="font-semibold">Mutasi kas/bank gagal dimuat</p><p className="mt-1">{data.error}</p></div><ActionButton variant="outline" size="sm" onClick={() => void data.reload()}>Coba lagi</ActionButton></div>}
    {!data.error && <section className="space-y-3"><div><h2 className="flex items-center gap-2 text-base font-bold text-[var(--fg)]"><CalendarDays size={18} className="text-[var(--primary)]" />Riwayat Mutasi</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Klik baris mutasi untuk membuka rincian. Daftar menampilkan transaksi yang sudah tercatat di buku kas System.</p></div>{data.entries.length || data.loading ? <SystemLedgerTable rows={data.entries} loading={data.loading} pagination={data.pagination} onDetail={(row) => void openDetail(row)} onPageChange={data.setPage} /> : <EmptyState variant="dashed" title="Mutasi tidak ditemukan" description="Belum ada mutasi untuk filter yang dipilih." />}</section>}

    <BaseModal open={Boolean(selected)} onClose={() => setSelected(null)} title="Rincian Mutasi Kas & Bank" subtitle={selected?.source_reference || selected?.account_name || undefined} icon={<Eye size={18} />} size="lg" scroll="modal">
      {selected && <div className="space-y-4">{detailLoading ? <p className="py-10 text-center text-sm text-[var(--text-soft)]">Memuat detail mutasi…</p> : <>
        {detailError && <p role="alert" className="text-sm text-red-600">{detailError}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4"><div><p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-soft)]">{cashDirectionLabel(selected.direction)}</p><p className="mt-1 text-xl font-bold tabular-nums text-[var(--fg)]">{formatCashLedgerMoney(Number(selected.amount_in || 0) || Number(selected.amount_out || 0), selected.currency_code || "IDR")}</p></div><StatusPill status={selected.direction === "IN" ? "success" : "warning"} label={cashDirectionLabel(selected.direction)} size="sm" variant="soft" /></div>
        <DataTable columns={detailColumns} data={detailRows} getRowKey={(row) => row.label} minWidth={480} emptyText="Rincian mutasi tidak tersedia." />
      </>}</div>}
    </BaseModal>

    <StickyActionCard
      icon={<Banknote size={18} />}
      title="Mutasi Operasional"
      description="Catat dana operasional yang belum tercatat otomatis."
      action={<ActionButton disabled={!data.accounts.some((account) => account.is_active)} onClick={() => setManualMutationOpen(true)}><Plus size={16} />Tambah Mutasi</ActionButton>}
    />
    <ManualMutationDrawer
      open={manualMutationOpen}
      accounts={data.accounts}
      onClose={() => setManualMutationOpen(false)}
      onSave={saveManualMutation}
    />
  </div></AdminGuard>;
}
