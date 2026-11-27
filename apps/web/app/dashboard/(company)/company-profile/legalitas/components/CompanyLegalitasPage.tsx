"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, Clock3, FileCheck2, FileText, PencilLine, Plus, RefreshCw, Search, ShieldAlert, Trash2 } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import PageHeader from "@/components/ui/common/PageHeader";
import EmptyState from "@/components/ui/common/EmptyState";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatCard from "@/components/ui/cards/StatCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import BaseModal from "@/components/modals/BaseModal";
import TextInput from "@/components/ui/forms/TextInput";
import CompanyLegalitasDrawer from "./CompanyLegalitasDrawer";
import useCompanyLegalitas from "../hooks/useCompanyLegalitas";
import type { CompanyLegalitas } from "../types/companyLegalitas.types";
import { formatCompanyLegalitasDate } from "../utils/companyLegalitas.utils";

export default function CompanyLegalitasPage() {
  const data = useCompanyLegalitas();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<CompanyLegalitas | null>(null);
  const [query, setQuery] = useState("");
  const [aktaOnly, setAktaOnly] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CompanyLegalitas | null>(null);
  const [password, setPassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setAktaOnly(params.get("jenis")?.toLowerCase() === "akta");
    if (params.get("action") === "add") setDrawerOpen(true);
    if (params.has("action") || params.has("jenis")) window.history.replaceState({}, "", window.location.pathname);
  }, []);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return data.rows.filter((row) => {
      const matchesAkta = !aktaOnly || /akta/i.test(row.nama);
      const matchesQuery = !needle || [row.nama, row.nomor, row.instansi_penerbit, row.nama_notaris, row.kedudukan_notaris, row.klasifikasi, row.kualifikasi, row.keterangan].some((value) => value?.toLocaleLowerCase("id-ID").includes(needle));
      return matchesAkta && matchesQuery;
    });
  }, [aktaOnly, data.rows, query]);

  const summary = useMemo(() => ({
    total: data.rows.length,
    active: data.rows.filter((row) => row.status === "aktif" || row.status === "no_expiry").length,
    warning: data.rows.filter((row) => row.status === "warning").length,
    expired: data.rows.filter((row) => row.status === "expired").length,
    missingFiles: data.rows.filter((row) => !row.file_url).length,
  }), [data.rows]);

  const openCreate = () => { setCurrent(null); setDrawerOpen(true); };
  const openEdit = (row: CompanyLegalitas) => { setCurrent(row); setDrawerOpen(true); };

  const remove = async () => {
    if (!deleteTarget) return;
    setDeleteError("");
    const ok = await data.remove(deleteTarget.id, password);
    if (ok) { setDeleteTarget(null); setPassword(""); }
    else setDeleteError(data.error || "Dokumen gagal dihapus.");
  };

  return (
    <div className="w-full space-y-5 px-2 pb-36 text-[var(--fg)] sm:space-y-6">
      <PageHeader
        title={aktaOnly ? "Dokumen Akta" : "Legalitas Perusahaan"}
        subtitle={aktaOnly ? "Akta pendirian dan perubahan adalah bagian dari dokumen legalitas perusahaan." : "Kelola semua dokumen legal perusahaan dalam satu tempat."}
        icon={<FileText size={23} />}
        gradient
        className="mt-3"
        actions={(
          <div className="flex flex-wrap items-center gap-2">
            <ActionButton variant="outline" icon={<RefreshCw size={15} />} onClick={() => void data.reload(true)} disabled={data.refreshing} aria-label="Muat ulang legalitas">Muat ulang</ActionButton>
            {aktaOnly && <ActionButton variant="secondary" onClick={() => setAktaOnly(false)}>Semua dokumen</ActionButton>}
          </div>
        )}
      />

      {data.error && <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">{data.error}</div>}

      {data.loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((item) => <GlassCard key={item} className="h-28 animate-pulse rounded-2xl bg-[var(--surface-soft)]" />)}</div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total dokumen" value={summary.total} icon={<FileText size={18} />} />
            <StatCard title="Berlaku" value={summary.active} icon={<BadgeCheck size={18} />} color="green" />
            <StatCard title="Segera berakhir" value={summary.warning} icon={<AlertTriangle size={18} />} color="yellow" />
            <StatCard title="Kedaluwarsa" value={summary.expired} icon={<Clock3 size={18} />} color="red" />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.32fr)]">
            <GlassCard className="space-y-4 rounded-3xl p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div><h2 className="font-bold">Daftar dokumen</h2><p className="mt-1 text-xs text-[var(--text-soft)]">Akta, NIB, NPWP, dan legalitas lainnya.</p></div>
                <ActionButton variant="primary" icon={<Plus size={16} />} onClick={openCreate}>Tambah dokumen</ActionButton>
              </div>
              <label className="relative block">
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-soft)]" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, nomor, atau instansi..." className="h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] pl-10 pr-3 text-sm text-[var(--fg)] outline-none transition focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-primary-soft)]" />
              </label>
              {!filtered.length ? (
                <EmptyState title={query || aktaOnly ? "Dokumen tidak ditemukan" : "Belum ada dokumen legalitas"} description={query || aktaOnly ? "Ubah kata pencarian atau tampilkan semua dokumen." : "Tambahkan dokumen legal perusahaan. NIB dan NPWP dari setup awal akan muncul otomatis."} />
              ) : (
                <div className="space-y-3">
                  {filtered.map((row) => <LegalitasRow key={row.id} row={row} onEdit={() => openEdit(row)} onDelete={() => { setDeleteTarget(row); setPassword(""); setDeleteError(""); }} />)}
                </div>
              )}
            </GlassCard>

            <div className="space-y-4">
              <SummaryCard icon={FileCheck2} label="File perlu dilengkapi" value={summary.missingFiles} accent={summary.missingFiles ? "amber" : "emerald"} description="Dokumen belum memiliki lampiran file." />
              <GlassCard className="space-y-3 rounded-3xl p-5">
                <div className="flex items-center gap-2 font-bold"><ShieldAlert size={17} className="text-[var(--brand-primary)]" />Data onboarding</div>
                <p className="text-sm leading-6 text-[var(--text-soft)]">NIB dan NPWP yang disetujui saat setup awal ditampilkan di sini. Nomor dikelola dari Legalitas, sedangkan halaman Identitas hanya menampilkannya.</p>
              </GlassCard>
            </div>
          </div>
        </>
      )}

      <StickyActionCard icon={<FileText size={19} />} title="Lengkapi dokumen perusahaan" description="Tambahkan legalitas lain dan unggah file dokumen yang belum tersedia." action={<ActionButton variant="primary" icon={<Plus size={16} />} onClick={openCreate}>Tambah dokumen</ActionButton>} />

      <CompanyLegalitasDrawer open={drawerOpen} current={current} rows={data.rows} saving={data.saving} error={data.error} onClose={() => { if (!data.saving) setDrawerOpen(false); }} onSave={data.save} />

      <BaseModal open={Boolean(deleteTarget)} onClose={() => { if (!data.saving) setDeleteTarget(null); }} title="Hapus dokumen legalitas" subtitle={deleteTarget?.nama} size="sm" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={() => setDeleteTarget(null)} disabled={data.saving}>Batal</ActionButton><ActionButton variant="destructive" icon={<Trash2 size={15} />} onClick={() => void remove()} loading={data.saving} disabled={!password.trim()}>Hapus</ActionButton></div>}>
        <div className="space-y-4">
          {deleteError && <p role="alert" className="text-sm text-red-600">{deleteError}</p>}
          <p className="text-sm leading-6 text-[var(--text-soft)]">Masukkan kata sandi owner untuk menghapus dokumen ini.</p>
          <TextInput type="password" label="Kata sandi owner" value={password} onChange={(value) => setPassword(String(value))} placeholder="Masukkan kata sandi" autoComplete="current-password" />
        </div>
      </BaseModal>
    </div>
  );
}

function LegalitasRow({ row, onEdit, onDelete }: { row: CompanyLegalitas; onEdit: () => void; onDelete: () => void }) {
  const status = row.status ?? "no_expiry";
  const statusLabel = status === "expired" ? "Kedaluwarsa" : status === "warning" ? "Segera berakhir" : status === "no_expiry" ? "Tanpa masa berlaku" : "Berlaku";
  const statusClass = status === "expired" ? "border-red-500/20 bg-red-500/5 text-red-700 dark:text-red-300" : status === "warning" ? "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300" : "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300";
  return (
    <article className="rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-4 transition hover:border-[var(--brand-primary)]/35 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><FileText size={18} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-words font-bold">{row.nama || "Dokumen legalitas"}</h3>
            {row.source_key && <span className="rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--brand-primary)]">Dari setup awal</span>}
          </div>
          <p className="mt-1 break-all text-sm text-[var(--text-soft)]">{row.nomor || "Nomor belum diisi"}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[var(--text-soft)]">
            {row.tanggal_terbit && <span>Terbit {formatCompanyLegalitasDate(row.tanggal_terbit)}</span>}
            {row.tanggal_berakhir && <span>· Berakhir {formatCompanyLegalitasDate(row.tanggal_berakhir)}</span>}
            {row.instansi_penerbit && <span>· {row.instansi_penerbit}</span>}
            {row.nama_notaris && <span>· Notaris {row.nama_notaris}{row.kedudukan_notaris ? `, ${row.kedudukan_notaris}` : ""}</span>}
            {row.klasifikasi && <span>· {row.klasifikasi}{row.kualifikasi ? ` · ${row.kualifikasi}` : ""}</span>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass}`}>{statusLabel}</span>
            <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${row.file_url ? "border-[var(--border-soft)] text-[var(--text-soft)]" : "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300"}`}>
              {row.file_url ? "File tersedia" : "File belum diunggah"}
            </span>
            {row.file_url && <a href={row.file_url} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">Lihat file</a>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ActionButton variant="ghost" size="sm" icon={<PencilLine size={15} />} title="Edit atau unggah file" aria-label={`Edit ${row.nama}`} onClick={onEdit} />
          {!row.source_key && <ActionButton variant="ghost" size="sm" icon={<Trash2 size={15} />} title="Hapus" aria-label={`Hapus ${row.nama}`} className="!text-red-500" onClick={onDelete} />}
        </div>
      </div>
      {row.keterangan && <p className="mt-3 border-t border-[var(--border-soft)] pt-3 text-xs leading-5 text-[var(--text-soft)]">{row.keterangan}</p>}
    </article>
  );
}
