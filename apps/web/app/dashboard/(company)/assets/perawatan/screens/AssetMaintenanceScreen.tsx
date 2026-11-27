"use client";

import { useMemo, useState } from "react";
import { Activity, BadgeCheck, CalendarClock, CheckCircle2, FilePlus2, Play, Wrench } from "lucide-react";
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
import type { AssetMaintenance, MaintenanceTableRow } from "../types/asset-maintenance.types";
import { useAssetMaintenance } from "../hooks/useAssetMaintenance";
import { startAssetMaintenance } from "../services/asset-maintenance.service";
import { maintenanceAssetName, maintenanceCurrency, maintenanceDate, maintenanceErrorMessage, maintenanceTypeLabel } from "../utils/asset-maintenance.utils";
import MaintenanceStatusBadge from "../components/MaintenanceStatusBadge";
import MaintenanceCreateDrawer from "../components/MaintenanceCreateDrawer";
import MaintenanceCompleteDrawer from "../components/MaintenanceCompleteDrawer";

const statusOptions = [
  { value: "all", label: "Semua Status" },
  { value: "pending_approval", label: "Menunggu Persetujuan" },
  { value: "approved", label: "Disetujui" },
  { value: "scheduled", label: "Terjadwal" },
  { value: "in_progress", label: "Sedang Dikerjakan" },
  { value: "completed", label: "Selesai" },
  { value: "rejected", label: "Ditolak" },
  { value: "cancelled", label: "Dibatalkan" },
];

export default function AssetMaintenanceScreen() {
  const { rows: maintenanceRows, assets, loading, error, reload } = useAssetMaintenance();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<AssetMaintenance | null>(null);
  const [startTarget, setStartTarget] = useState<AssetMaintenance | null>(null);
  const [completeTarget, setCompleteTarget] = useState<AssetMaintenance | null>(null);
  const [starting, setStarting] = useState(false);
  const [feedback, setFeedback] = useState<{ title: string; message: string } | null>(null);
  const [actionError, setActionError] = useState("");

  const filteredRows = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("id-ID");
    return maintenanceRows.filter((row) => {
      const day = String(row.scheduled_date ?? "").slice(0, 10);
      const assetName = maintenanceAssetName(row, assets).toLocaleLowerCase("id-ID");
      const matchesText = !normalized || [assetName, row.title, row.description, row.assigned_to]
        .some((value) => String(value ?? "").toLocaleLowerCase("id-ID").includes(normalized));
      return matchesText && (status === "all" || row.status === status) && (!fromDate || day >= fromDate) && (!toDate || day <= toDate);
    });
  }, [assets, fromDate, maintenanceRows, query, status, toDate]);

  const summary = useMemo(() => ({
    pending: maintenanceRows.filter((row) => row.status === "pending_approval").length,
    scheduled: maintenanceRows.filter((row) => row.status === "scheduled" || row.status === "approved").length,
    progress: maintenanceRows.filter((row) => row.status === "in_progress").length,
    completed: maintenanceRows.filter((row) => row.status === "completed").length,
  }), [maintenanceRows]);

  const tableRows = useMemo<MaintenanceTableRow[]>(() => filteredRows.map((row, index) => ({
    ...row,
    rowNumber: index + 1,
    assetName: maintenanceAssetName(row, assets),
    scheduledLabel: maintenanceDate(row.scheduled_date),
  })), [assets, filteredRows]);

  const columns: DataTableColumn<MaintenanceTableRow>[] = [
    { key: "rowNumber", label: "No", width: 54, align: "center" },
    { key: "assetName", label: "Aset / Pekerjaan", width: 290, render: (row) => <div className="min-w-0"><p className="truncate font-semibold text-[var(--fg)]">{row.assetName}</p><p className="mt-0.5 truncate text-[10px] text-[var(--text-soft)]">{row.title}</p></div> },
    { key: "maintenance_type", label: "Jenis", width: 115, render: (row) => maintenanceTypeLabel(row.maintenance_type) },
    { key: "scheduledLabel", label: "Jadwal", width: 140 },
    { key: "assigned_to", label: "PIC / Vendor", width: 175, render: (row) => row.assigned_to || "Belum ditentukan" },
    { key: "estimated_cost", label: "Estimasi", width: 150, align: "right", render: (row) => maintenanceCurrency(row.estimated_cost) },
    { key: "status", label: "Status", width: 165, render: (row) => <MaintenanceStatusBadge status={row.status} /> },
  ];

  async function confirmStart() {
    if (!startTarget) return;
    setStarting(true); setActionError("");
    try {
      await startAssetMaintenance(startTarget.id);
      setStartTarget(null); setSelected(null);
      setFeedback({ title: "Perawatan dimulai", message: "Status pekerjaan berubah menjadi Sedang Dikerjakan." });
      await reload();
    } catch (cause) { setActionError(maintenanceErrorMessage(cause, "Pekerjaan belum dapat dimulai.")); }
    finally { setStarting(false); }
  }

  const noAssets = !loading && !error && assets.length === 0;
  const canCreate = !loading && !error && assets.length > 0;
  const completionSaved = () => {
    setCompleteTarget(null); setSelected(null);
    setFeedback({ title: "Hasil perawatan tersimpan", message: "Riwayat pekerjaan dan biaya aktual tercatat. Depresiasi aset tidak diubah otomatis." });
    void reload();
  };

  return <div className="space-y-5 px-2 pb-32 text-[var(--fg)]">
    <PageHeader title="Perawatan Aset" subtitle="Jadwalkan perawatan, proses pekerjaan, dan simpan riwayat kondisi serta biaya aset." icon={<Wrench size={24} />} className="mt-6" />

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard icon={CalendarClock} label="Menunggu Persetujuan" value={summary.pending} accent="yellow" />
      <SummaryCard icon={Activity} label="Terjadwal" value={summary.scheduled} accent="blue" />
      <SummaryCard icon={Wrench} label="Sedang Dikerjakan" value={summary.progress} accent="orange" />
      <SummaryCard icon={CheckCircle2} label="Selesai" value={summary.completed} accent="emerald" />
    </div>

    {error ? <EmptyState title="Data perawatan belum dapat dimuat" description={error} actionLabel="Muat Ulang" onAction={reload} variant="compact" /> : noAssets ? <EmptyState title="Belum ada aset untuk dirawat" description="Daftarkan aset terlebih dahulu. Setelah itu, jadwal preventif atau perbaikannya dapat dicatat di sini." variant="dashed" /> : <>
      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div><h2 className="text-sm font-bold">Filter Perawatan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Cari aset atau pekerjaan, lalu filter berdasarkan status dan tanggal jadwal.</p></div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <SearchInput value={query} onChange={setQuery} placeholder="Cari aset, pekerjaan, PIC..." />
          <SearchableSelect ariaLabel="Filter status perawatan" placeholder="Semua Status" value={status} onChange={(value) => setStatus(String(value || "all"))} options={statusOptions} hideEmptyOption />
          <DatePicker label="Jadwal Dari" value={fromDate} onChange={(value) => setFromDate(value ?? "")} />
          <DatePicker label="Jadwal Sampai" value={toDate} onChange={(value) => setToDate(value ?? "")} minDate={fromDate ? new Date(fromDate + "T00:00:00") : undefined} />
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2"><div><h2 className="text-sm font-bold">Jadwal & Riwayat Perawatan</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Pilih satu baris untuk membuka detail dan langkah pekerjaan berikutnya.</p></div><span className="text-xs text-[var(--text-soft)]">{filteredRows.length} pekerjaan</span></div>
        {!loading && maintenanceRows.length === 0 ? <EmptyState title="Belum ada jadwal perawatan" description="Gunakan tombol Jadwalkan Perawatan untuk mencatat servis preventif atau perbaikan aset." variant="dashed" /> : !loading && tableRows.length === 0 ? <EmptyState title="Data perawatan tidak ditemukan" description="Sesuaikan kata kunci, status, atau rentang tanggal." variant="compact" /> : <DataTable columns={columns} data={tableRows} loading={loading} getRowKey={(row) => row.id} onRowClick={(row) => setSelected(row)} minWidth={1120} headerVariant="theme" rowClassName="cursor-pointer" />}
      </GlassCard>
    </>}

    {canCreate && <StickyActionCard icon={<FilePlus2 size={18} />} title="Jadwalkan Perawatan" description="Buat jadwal preventif atau catat perbaikan aset." action={<ActionButton icon={FilePlus2} onClick={() => setCreateOpen(true)}>Jadwalkan Perawatan</ActionButton>} />}

    <MaintenanceCreateDrawer open={createOpen} assets={assets} onClose={() => setCreateOpen(false)} onSaved={(requiresApproval) => {
      setCreateOpen(false);
      setFeedback(requiresApproval
        ? { title: "Pengajuan perawatan dikirim", message: "Pekerjaan dengan estimasi biaya masuk ke Approval Center dan menunggu persetujuan." }
        : { title: "Jadwal perawatan tersimpan", message: "Pekerjaan siap dilaksanakan sesuai konfigurasi approval. Biaya aktual dapat dicatat setelah pekerjaan selesai." });
      void reload();
    }} />

    <Drawer open={Boolean(selected)} onClose={() => setSelected(null)} title="Detail Perawatan Aset" description="Rincian jadwal, status, dan hasil pekerjaan." size="md">
      {selected && <div className="space-y-4 px-5 py-5">
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]/50 p-4"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-soft)]">Aset</p><h3 className="mt-1 truncate text-base font-bold">{maintenanceAssetName(selected, assets)}</h3><p className="mt-1 text-xs text-[var(--text-soft)]">{selected.title} · {maintenanceTypeLabel(selected.maintenance_type)}</p></div><MaintenanceStatusBadge status={selected.status} /></div>
        <DetailLine label="Jadwal" value={maintenanceDate(selected.scheduled_date)} />
        {selected.started_date && <DetailLine label="Mulai Dikerjakan" value={maintenanceDate(selected.started_date)} />}
        <DetailLine label="PIC / Vendor" value={selected.assigned_to || "Belum ditentukan"} />
        <DetailLine label="Estimasi Biaya" value={maintenanceCurrency(selected.estimated_cost)} />
        {selected.actual_cost !== null && selected.actual_cost !== undefined && <DetailLine label="Biaya Aktual" value={maintenanceCurrency(selected.actual_cost)} />}
        {selected.completed_date && <DetailLine label="Tanggal Selesai" value={maintenanceDate(selected.completed_date)} />}
        {selected.description && <DetailText label="Rincian / Keluhan" value={selected.description} />}
        {selected.completion_note && <DetailText label="Hasil Pekerjaan" value={selected.completion_note} />}
        {selected.capital_review_required && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-800 dark:text-amber-200">Pekerjaan ditandai untuk tinjauan kapitalisasi. Depresiasi belum diubah otomatis.</p>}
        {selected.status === "pending_approval" && <p className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-[var(--text-soft)]">Menunggu persetujuan di Approval Center. Pekerjaan belum dapat dimulai.</p>}
        {(selected.status === "scheduled" || selected.status === "approved") && <ActionButton icon={Play} fullWidth onClick={() => setStartTarget(selected)}>Mulai Pekerjaan</ActionButton>}
        {selected.status === "in_progress" && <ActionButton icon={CheckCircle2} fullWidth onClick={() => setCompleteTarget(selected)}>Catat Hasil & Selesaikan</ActionButton>}
      </div>}
    </Drawer>

    <MaintenanceCompleteDrawer row={completeTarget} onClose={() => setCompleteTarget(null)} onSaved={completionSaved} />

    <BaseModal open={Boolean(startTarget)} onClose={() => !starting && setStartTarget(null)} title="Mulai pekerjaan perawatan?" subtitle={startTarget?.title} icon={<Play size={20} />} size="sm" role="alertdialog" footer={<div className="flex justify-end gap-3"><ActionButton variant="outline" disabled={starting} onClick={() => setStartTarget(null)}>Batal</ActionButton><ActionButton icon={Play} loading={starting} onClick={() => void confirmStart()}>Mulai</ActionButton></div>}>
      <p className="text-sm leading-6 text-[var(--text-soft)]">Status akan berubah menjadi Sedang Dikerjakan dan pekerjaan tercatat mulai dilaksanakan.</p>
      {actionError && <p role="alert" className="mt-3 text-xs text-rose-600">{actionError}</p>}
    </BaseModal>

    <BaseModal open={Boolean(feedback)} onClose={() => setFeedback(null)} title={feedback?.title} icon={<BadgeCheck size={20} />} size="sm" footer={<div className="flex justify-end"><ActionButton onClick={() => setFeedback(null)}>Mengerti</ActionButton></div>}>
      <p className="text-sm leading-6 text-[var(--text-soft)]">{feedback?.message}</p>
    </BaseModal>
  </div>;
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-[var(--border-soft)] py-2.5 text-xs"><span className="text-[var(--text-soft)]">{label}</span><span className="text-right font-semibold">{value}</span></div>;
}

function DetailText({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-[var(--border-soft)] p-3"><p className="text-[10px] font-semibold text-[var(--text-soft)]">{label}</p><p className="mt-1 whitespace-pre-wrap text-sm leading-6">{value}</p></div>;
}
