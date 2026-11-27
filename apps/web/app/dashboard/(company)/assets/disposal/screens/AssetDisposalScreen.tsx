"use client";

import { useMemo, useState } from "react";
import { BadgeCheck, CalendarClock, CheckCircle2, CircleDollarSign, FilePlus2, PackageX, Play, ShieldCheck, Trash2 } from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import DatePicker from "@/components/ui/forms/DatePicker";
import DataTable, { type DataTableColumn } from "@/components/ui/forms/DataTable";
import BaseModal from "@/components/modals/BaseModal";
import Drawer from "@/components/Drawer";
import type { AssetDisposal, DisposalTableRow } from "../types/asset-disposal";
import { useAssetDisposals } from "../hooks/useAssetDisposals";
import { approveAssetDisposal, executeAssetDisposal } from "../services/asset-disposal.service";
import { disposalStatusLabel, formatDisposalCurrency, formatDisposalDate, getApiErrorMessage, getDisposalAssetName } from "../utils/asset-disposal.utils";
import DisposalStatusBadge from "../components/DisposalStatusBadge";
import AssetDisposalFormDrawer from "../components/AssetDisposalFormDrawer";

type PendingAction = { kind: "approve" | "execute"; row: AssetDisposal } | null;

const statusOptions = [
  { value: "all", label: "Semua Status" },
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "executed", label: "Dieksekusi" },
  { value: "rejected", label: "Ditolak" },
];

export default function AssetDisposalScreen() {
  const { disposals, assets, loading, error, reload, setDisposals } = useAssetDisposals();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<AssetDisposal | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string; success: boolean } | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return disposals.filter((row) => {
      const date = String(row.tanggal_pengajuan ?? "").slice(0, 10);
      const assetName = getDisposalAssetName(row, assets).toLocaleLowerCase("id-ID");
      const matchesQuery = !query || [assetName, row.alasan, row.asset_id, row.id].some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(query));
      return matchesQuery && (status === "all" || row.status === status) && (!fromDate || date >= fromDate) && (!toDate || date <= toDate);
    });
  }, [assets, disposals, fromDate, search, status, toDate]);

  const summary = useMemo(() => ({
    total: disposals.length,
    pending: disposals.filter((row) => row.status === "pending").length,
    approved: disposals.filter((row) => row.status === "approved").length,
    executed: disposals.filter((row) => row.status === "executed").length,
  }), [disposals]);

  const rows = useMemo<DisposalTableRow[]>(() => filtered.map((row, index) => ({
    ...row,
    rowNumber: index + 1,
    assetName: getDisposalAssetName(row, assets),
    requestDate: formatDisposalDate(row.tanggal_pengajuan),
    executionDate: formatDisposalDate(row.tanggal_eksekusi),
  })), [assets, filtered]);

  const columns: DataTableColumn<DisposalTableRow>[] = [
    { key: "rowNumber", label: "No", width: 58, align: "center" },
    { key: "assetName", label: "Aset", width: 230, render: (row) => <div className="min-w-0"><p className="truncate font-semibold text-[var(--fg)]">{row.assetName}</p><p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.asset?.kategori?.name || assets.find((asset) => asset.id === row.asset_id)?.kategori?.name || "Aset company"}</p></div> },
    { key: "requestDate", label: "Tanggal Pengajuan", width: 145 },
    { key: "nilai_buku", label: "Nilai Buku", width: 155, align: "right", render: (row) => formatDisposalCurrency(row.nilai_buku) },
    { key: "nilai_sisa", label: "Nilai Sisa", width: 155, align: "right", render: (row) => formatDisposalCurrency(row.nilai_sisa) },
    { key: "status", label: "Status", width: 125, render: (row) => <DisposalStatusBadge status={row.status} /> },
  ];

  async function confirmAction() {
    if (!pendingAction) return;
    setBusy(true);
    try {
      if (pendingAction.kind === "approve") await approveAssetDisposal(pendingAction.row.id);
      else await executeAssetDisposal(pendingAction.row.id);
      setFeedback({
        title: pendingAction.kind === "approve" ? "Disposal disetujui" : "Disposal selesai dieksekusi",
        message: pendingAction.kind === "approve" ? "Aset dapat dilanjutkan ke tahap pelepasan." : "Status disposal aset berhasil diperbarui.",
        success: true,
      });
      setPendingAction(null); setSelected(null); await reload();
    } catch (cause) {
      setFeedback({ title: "Perubahan belum berhasil", message: getApiErrorMessage(cause, "Status disposal belum dapat diperbarui."), success: false });
    } finally { setBusy(false); }
  }

  const emptyAssets = !loading && !error && assets.length === 0;
  const activeAction = pendingAction?.kind === "approve" ? "Setujui pengajuan disposal" : "Eksekusi disposal aset";

  return (
    <div className="space-y-5 px-2 pb-32 text-[var(--fg)]">
      <PageHeader title="Disposal Aset" subtitle="Kelola pengajuan pelepasan aset, persetujuan, dan pencatatan eksekusinya." icon={<Trash2 size={24} />} className="mt-6" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={PackageX} label="Total Pengajuan" value={summary.total} accent="blue" />
        <SummaryCard icon={CalendarClock} label="Menunggu" value={summary.pending} accent="yellow" />
        <SummaryCard icon={ShieldCheck} label="Disetujui" value={summary.approved} accent="emerald" />
        <SummaryCard icon={CheckCircle2} label="Dieksekusi" value={summary.executed} accent="indigo" />
      </div>

      {emptyAssets ? (
        <EmptyState title="Belum ada aset terdaftar" description="Disposal hanya dapat diajukan untuk aset yang sudah tercatat di modul Registrasi Aset." variant="dashed" className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)] px-6" />
      ) : (
        <>
          <GlassCard className="space-y-4 p-4 sm:p-5">
            <div><h2 className="text-sm font-bold">Filter Pengajuan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Cari aset atau alasan, lalu persempit daftar menurut status dan tanggal pengajuan.</p></div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <SearchInput value={search} onChange={setSearch} placeholder="Cari nama aset atau alasan..." />
              <SearchableSelect ariaLabel="Filter status disposal" placeholder="Semua Status" value={status} onChange={(value) => setStatus(String(value || "all"))} options={statusOptions} hideEmptyOption />
              <DatePicker label="Dari Tanggal" value={fromDate} onChange={(value) => setFromDate(value ?? "")} />
              <DatePicker label="Sampai Tanggal" value={toDate} onChange={(value) => setToDate(value ?? "")} minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined} />
            </div>
          </GlassCard>

          <GlassCard className="space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-sm font-bold">Daftar Disposal Aset</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Pilih baris untuk meninjau alasan dan rincian status.</p></div><span className="text-xs text-[var(--text-soft)]">{filtered.length} pengajuan</span></div>
            {error ? <EmptyState title="Data disposal belum dapat dimuat" description={error} actionLabel="Muat Ulang" onAction={reload} variant="compact" /> : !loading && disposals.length === 0 ? <EmptyState title="Belum ada pengajuan disposal" description="Mulai dengan mengajukan pelepasan aset. Pengajuan akan tersimpan dengan status Menunggu." variant="dashed" /> : !loading && rows.length === 0 ? <EmptyState title="Pengajuan tidak ditemukan" description="Sesuaikan kata kunci, status, atau rentang tanggal filter." variant="compact" /> : <DataTable columns={columns} data={rows} loading={loading} getRowKey={(row) => row.id} onRowClick={(row) => setSelected(row)} minWidth={920} headerVariant="theme" rowClassName="cursor-pointer" />}
          </GlassCard>
        </>
      )}

      {!error && !loading && assets.length > 0 && <StickyActionCard icon={<FilePlus2 size={18} />} title="Ajukan Pelepasan Aset" description="Lengkapi alasan dan nilai aset untuk memulai proses disposal." action={<ActionButton icon={FilePlus2} onClick={() => setFormOpen(true)}>Ajukan Disposal</ActionButton>} />}

      <AssetDisposalFormDrawer open={formOpen} assets={assets} onClose={() => setFormOpen(false)} onSaved={() => { setFormOpen(false); setFeedback({ title: "Pengajuan disposal tersimpan", message: "Pengajuan tercatat dengan status Menunggu dan belum mengubah data aset.", success: true }); void reload(); }} />

      <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title="Rincian Disposal" description="Informasi pengajuan dan tahapan pelepasan aset." size="md">
        {selected && <div className="space-y-4 px-5 py-5">
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">Aset</p><h3 className="mt-1 truncate text-base font-bold">{getDisposalAssetName(selected, assets)}</h3><p className="mt-1 text-[10px] text-[var(--text-soft)]">{assets.find((asset) => asset.id === selected.asset_id)?.kategori?.name || "Aset company"}</p></div><DisposalStatusBadge status={selected.status} /></div>
          <DetailLine label="Tanggal Pengajuan" value={formatDisposalDate(selected.tanggal_pengajuan)} />
          <DetailLine label="Nilai Buku" value={formatDisposalCurrency(selected.nilai_buku)} />
          <DetailLine label="Nilai Sisa / Hasil Pelepasan" value={formatDisposalCurrency(selected.nilai_sisa)} />
          <div className="rounded-xl border border-[var(--border-soft)] p-3"><p className="text-[10px] font-semibold text-[var(--text-soft)]">Alasan</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6">{selected.alasan || "Belum ada keterangan."}</p></div>
          {selected.tanggal_eksekusi && <DetailLine label="Tanggal Eksekusi" value={formatDisposalDate(selected.tanggal_eksekusi)} />}
          {selected.status === "pending" && <ActionButton icon={BadgeCheck} fullWidth onClick={() => { setPendingAction({ kind: "approve", row: selected }); }}>Setujui Pengajuan</ActionButton>}
          {selected.status === "approved" && <ActionButton icon={Play} fullWidth onClick={() => { setPendingAction({ kind: "execute", row: selected }); }}>Eksekusi Disposal</ActionButton>}
        </div>}
      </Drawer>

      <BaseModal open={Boolean(pendingAction)} onClose={() => !busy && setPendingAction(null)} title={activeAction} subtitle={pendingAction ? `${getDisposalAssetName(pendingAction.row, assets)} · ${formatDisposalCurrency(pendingAction.row.nilai_buku)}` : undefined} icon={pendingAction?.kind === "approve" ? <BadgeCheck size={20} /> : <CircleDollarSign size={20} />} size="sm" role="alertdialog" footer={<div className="flex justify-end gap-3"><ActionButton variant="outline" disabled={busy} onClick={() => setPendingAction(null)}>Batal</ActionButton><ActionButton icon={pendingAction?.kind === "approve" ? BadgeCheck : Play} loading={busy} onClick={() => void confirmAction()}>{pendingAction?.kind === "approve" ? "Setujui" : "Eksekusi"}</ActionButton></div>}>
        <p className="text-sm leading-6 text-[var(--text-soft)]">{pendingAction?.kind === "approve" ? "Pengajuan akan berubah menjadi Disetujui dan dapat dilanjutkan ke tahap eksekusi." : "Eksekusi menandai aset telah dilepas. Pastikan pelepasan fisik dan pencatatan nilainya sudah dilakukan."}</p>
      </BaseModal>

      <BaseModal open={Boolean(feedback)} onClose={() => setFeedback(null)} title={feedback?.title} icon={feedback?.success ? <CheckCircle2 size={20} /> : <PackageX size={20} />} size="sm" footer={<div className="flex justify-end"><ActionButton onClick={() => setFeedback(null)}>Mengerti</ActionButton></div>}>
        <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
      </BaseModal>
    </div>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] py-2.5 text-xs"><span className="text-[var(--text-soft)]">{label}</span><span className="text-right font-semibold">{value}</span></div>;
}
