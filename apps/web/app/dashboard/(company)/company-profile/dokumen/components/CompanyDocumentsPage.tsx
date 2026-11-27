//============================================================================================
//apps\web\app\dashboard\(company)\company-profile\dokumen\components\CompanyDocumentsPage.tsx
//============================================================================================
'use client';

import { useMemo, useState } from 'react';
import { ClipboardList, Download, File, FileText, LoaderCircle, PencilLine, Plus, RefreshCw, Search, Settings2, Trash2 } from 'lucide-react';
import ActionButton from '@/components/ui/buttons/ActionButton';
import PageHeader from '@/components/ui/common/PageHeader';
import EmptyState from '@/components/ui/common/EmptyState';
import GlassCard from '@/components/ui/cards/GlassCard';
import StatCard from '@/components/ui/cards/StatCard';
import StickyActionCard from '@/components/ui/cards/StickyActionCard';
import SegmentedControl from '@/components/ui/forms/SegmentedControl';
import BaseModal from '@/components/modals/BaseModal';
import useCompanyDocuments from '../hooks/useCompanyDocuments';
import type { CompanyDocument, CompanyDocumentCategory } from '../types/companyDocument.types';
import { COMPANY_DOCUMENT_AREAS } from '../types/companyDocument.types';
import { filterCompanyDocuments, formatCompanyDocumentDate, formatCompanyDocumentSize, resolveCompanyDocumentUrl } from '../utils/companyDocument.utils';
import CompanyDocumentDrawer from './CompanyDocumentDrawer';

const AREA_ICONS = { administratif: ClipboardList, operasional: Settings2, template: FileText };

export default function CompanyDocumentsPage() {
  const data = useCompanyDocuments();
  const [category, setCategory] = useState<CompanyDocumentCategory>('administratif');
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<CompanyDocument | null>(null);
  const [detail, setDetail] = useState<CompanyDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CompanyDocument | null>(null);
  const filtered = useMemo(() => filterCompanyDocuments(data.rows, category, query), [category, data.rows, query]);
  const activeArea = COMPANY_DOCUMENT_AREAS.find((area) => area.id === category)!;
  const categoryRows = data.rows.filter((row) => row.category === category);
  const categorySize = categoryRows.reduce((total, row) => total + Number(row.file_size || 0), 0);

  const openCreate = () => { setCurrent(null); setDrawerOpen(true); };
  const openEdit = (row: CompanyDocument) => { setCurrent(row); setDrawerOpen(true); };
  const remove = async () => {
    if (!deleteTarget) return;
    if (await data.remove(deleteTarget.id)) setDeleteTarget(null);
  };

  return <div className="w-full space-y-5 px-2 pb-36 text-[var(--fg)] sm:space-y-6">
    <PageHeader title="Dokumen Perusahaan" subtitle="Arsip administrasi, operasional, dan template perusahaan" icon={<File size={23} />} gradient className="mt-3" actions={<ActionButton variant="outline" icon={<RefreshCw size={15} />} onClick={() => void data.reload(true)} disabled={data.refreshing} aria-label="Muat ulang dokumen">Muat ulang</ActionButton>} />
    {data.error && !drawerOpen && <div role="alert" className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300">{data.error}</div>}

    <div className="grid gap-3 sm:grid-cols-2">
      <StatCard title={`${activeArea.title} tersimpan`} value={categoryRows.length} icon={<FileText size={18} />} />
      <StatCard title="Total ukuran" value={formatCompanyDocumentSize(categorySize)} icon={<FileText size={18} />} color="green" />
    </div>

    <SegmentedControl ariaLabel="Kategori arsip perusahaan" size="sm" options={COMPANY_DOCUMENT_AREAS.map((area) => ({ value: area.id, label: area.title }))} value={category} onChange={(next) => { setCategory(next); setQuery(''); }} />

    <GlassCard className="space-y-4 rounded-3xl p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div><h2 className="font-bold">{activeArea.title}</h2><p className="mt-1 text-xs text-[var(--text-soft)]">{activeArea.description}</p></div>
      </div>
      <label className="relative block">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-soft)]" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama atau file dokumen..." className="h-11 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] pl-10 pr-3 text-sm text-[var(--fg)] outline-none transition focus:border-[var(--brand-primary)] focus:ring-2 focus:ring-[var(--brand-primary-soft)]" />
      </label>
      {data.loading ? <div className="grid min-h-40 place-items-center"><LoaderCircle className="animate-spin text-[var(--brand-primary)]" size={24} /></div> : !filtered.length ? <EmptyState title={query ? 'Dokumen tidak ditemukan' : 'Belum ada dokumen'} description={query ? 'Coba kata kunci pencarian lain.' : `Tambahkan ${activeArea.title.toLocaleLowerCase('id-ID')} untuk mulai membangun arsip perusahaan.`} /> : <div className="space-y-3">{filtered.map((row) => <DocumentRow key={row.id} row={row} busy={data.saving} onDetail={() => setDetail(row)} onEdit={() => openEdit(row)} onDelete={() => setDeleteTarget(row)} />)}</div>}
    </GlassCard>

    <StickyActionCard icon={<FileText size={19} />} title={activeArea.title} description={`Tambah dokumen ${activeArea.title.toLocaleLowerCase('id-ID')} perusahaan.`} action={<ActionButton variant="primary" icon={<Plus size={16} />} onClick={openCreate}>Tambah</ActionButton>} />
    <CompanyDocumentDrawer open={drawerOpen} current={current} defaultCategory={category} saving={data.saving} error={data.error} onClose={() => { if (!data.saving) setDrawerOpen(false); }} onSave={data.save} />

    <BaseModal open={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.title || 'Detail dokumen'} subtitle={detail ? activeCategoryLabel(detail.category) : undefined} size="md" footer={detail?.file_url ? <div className="flex justify-end"><ActionButton variant="primary" icon={<Download size={15} />} onClick={() => { const url = resolveCompanyDocumentUrl(detail.file_url); window.open(url, '_blank', 'noopener,noreferrer'); }}>Lihat / unduh dokumen</ActionButton></div> : undefined}>
      {detail && <div className="space-y-4">
        <DetailField label="Kategori" value={activeCategoryLabel(detail.category)} />
        <DetailField label="Nama file" value={detail.original_filename} />
        <DetailField label="Ukuran" value={formatCompanyDocumentSize(detail.file_size)} />
        <DetailField label="Terakhir diperbarui" value={formatCompanyDocumentDate(detail.updated_at)} />
        {detail.description && <DetailField label="Deskripsi" value={detail.description} />}
        {!detail.file_url && <p className="text-sm text-[var(--text-soft)]">Belum ada file dokumen.</p>}
      </div>}
    </BaseModal>

    <BaseModal open={Boolean(deleteTarget)} onClose={() => { if (!data.saving) setDeleteTarget(null); }} title="Hapus dokumen" subtitle={deleteTarget?.title} size="sm" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={() => setDeleteTarget(null)} disabled={data.saving}>Batal</ActionButton><ActionButton variant="destructive" icon={<Trash2 size={15} />} onClick={() => void remove()} loading={data.saving}>Hapus</ActionButton></div>}>
      <div className="space-y-3"><p className="text-sm leading-6 text-[var(--text-soft)]">Dokumen ini akan dihapus dari arsip perusahaan.</p>{data.error && <p role="alert" className="text-sm text-red-600">{data.error}</p>}</div>
    </BaseModal>
  </div>;
}

function DocumentRow({ row, busy, onDetail, onEdit, onDelete }: { row: CompanyDocument; busy: boolean; onDetail: () => void; onEdit: () => void; onDelete: () => void }) {
  const Icon = AREA_ICONS[row.category];
  return <article className="relative flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface)] p-4 transition hover:border-[var(--brand-primary)]/30 sm:p-5">
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"><Icon size={18} /></span>
    <div className="min-w-0 flex-1 pr-24"><h3 className="break-words font-bold">{row.title}</h3><p className="mt-1 break-all text-xs text-[var(--text-soft)]">{row.original_filename}</p><div className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-[var(--text-soft)]"><span>{formatCompanyDocumentSize(row.file_size)}</span><span>·</span><span>Diperbarui {formatCompanyDocumentDate(row.updated_at)}</span></div>{row.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--text-soft)]">{row.description}</p>}</div>
    <div className="absolute right-3 top-3 flex items-center gap-1"><ActionButton variant="ghost" size="sm" icon={<FileText size={15} />} title="Detail dokumen" aria-label={`Detail ${row.title}`} onClick={onDetail} /><ActionButton variant="ghost" size="sm" icon={<PencilLine size={15} />} title="Ubah dokumen" aria-label={`Ubah ${row.title}`} onClick={onEdit} /><ActionButton variant="ghost" size="sm" icon={<Trash2 size={15} />} title="Hapus dokumen" aria-label={`Hapus ${row.title}`} className="!text-red-500" onClick={onDelete} disabled={busy} /></div>
  </article>;
}

function DetailField({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-[var(--border-soft)] pb-3"><p className="text-xs font-semibold text-[var(--text-soft)]">{label}</p><p className="mt-1 break-words text-sm font-medium">{value}</p></div>;
}

function activeCategoryLabel(category: CompanyDocumentCategory) {
  return COMPANY_DOCUMENT_AREAS.find((area) => area.id === category)?.title ?? 'Dokumen perusahaan';
}
