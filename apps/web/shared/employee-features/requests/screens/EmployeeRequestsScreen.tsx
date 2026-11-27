"use client";

import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, Clock3, FilePlus2, XCircle } from 'lucide-react';
import PageHeader from '@/components/ui/common/PageHeader';
import ActionButton from '@/components/ui/buttons/ActionButton';
import GlassCard from '@/components/ui/cards/GlassCard';
import StatCard from '@/components/ui/cards/StatCard';
import BaseModal from '@/components/modals/BaseModal';
import SearchableSelect from '@/components/ui/forms/SearchableSelect';
import TextAreaInput from '@/components/ui/forms/TextAreaInput';
import DatePicker from '@/components/ui/forms/DatePicker';
import { EmployeeRequestRow } from '../components/EmployeeRequestRow';
import { useEmployeeRequests } from '../hooks/useEmployeeRequests';
import type { EmployeeRequestStatus, EmployeeRequestType } from '../types/employee-request';
import { clockInputToMinutes, filterRequests, formatClockInput, isValidClockInput, normalizeRequestStatus, REQUEST_STATUSES, REQUEST_TYPES } from '../utils/employee-request.utils';

export default function EmployeeRequestsScreen() {
  const requests = useEmployeeRequests();
  const [filter, setFilter] = useState<'ALL' | EmployeeRequestStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState<{ title: string; description: string } | null>(null);
  const [type, setType] = useState<EmployeeRequestType>('CUTI');
  const [date, setDate] = useState<string | undefined>();
  const [reason, setReason] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const visible = useMemo(() => filterRequests(requests.items, filter), [requests.items, filter]);
  const summary = useMemo(() => ({
    pending: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'PENDING').length,
    approved: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'APPROVED').length,
    rejected: requests.items.filter((item) => normalizeRequestStatus(item.approval_status) === 'REJECTED').length,
  }), [requests.items]);
  const isValid = Boolean(date && reason.trim()) && (type !== 'OVERTIME' || (isValidClockInput(startTime) && isValidClockInput(endTime) && clockInputToMinutes(endTime) > clockInputToMinutes(startTime)));
  const resetForm = () => { setFormOpen(false); setType('CUTI'); setDate(undefined); setReason(''); setStartTime(''); setEndTime(''); };

  const submit = async () => {
    setConfirmOpen(false);
    try {
      const result = await requests.create({ request_type: type, request_date: date!, reason: reason.trim(), ...(type === 'OVERTIME' ? { overtime_start: `${date}T${startTime}:00`, overtime_end: `${date}T${endTime}:00` } : {}) });
      resetForm();
      setNotice(result?.approval_required === false
        ? { title: 'Pengajuan diproses', description: 'Approval untuk menu ini tidak diaktifkan. Pengajuan langsung diproses.' }
        : { title: 'Pengajuan terkirim', description: 'Pengajuan tersimpan dan dikirim ke alur persetujuan perusahaan.' });
    } catch (cause) { setNotice({ title: 'Pengajuan gagal', description: cause instanceof Error ? cause.message : 'Pengajuan belum berhasil disimpan.' }); }
  };

  return <div className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Pengajuan Karyawan" subtitle="Kelola pengajuan cuti, izin, dan lembur Anda." className="mt-5" actions={<ActionButton icon={FilePlus2} onClick={() => setFormOpen(true)}>Buat Pengajuan</ActionButton>} />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title="Total Pengajuan" value={requests.items.length} icon={ClipboardList} variant="info" />
      <StatCard title="Menunggu" value={summary.pending} icon={Clock3} variant="warning" />
      <StatCard title="Disetujui" value={summary.approved} icon={CheckCircle2} variant="success" />
      <StatCard title="Ditolak" value={summary.rejected} icon={XCircle} variant="danger" />
    </div>
    <GlassCard className="space-y-3 p-4">
      <div className="flex flex-wrap gap-2">{REQUEST_STATUSES.map((item) => <button key={item.value} type="button" onClick={() => setFilter(item.value)} className={`rounded-full border px-3 py-2 text-[10px] font-semibold transition ${filter === item.value ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white' : 'border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)]'}`}>{item.label}</button>)}</div>
      <div className="flex items-center gap-2 text-xs font-bold"><CalendarDays size={15} className="text-[var(--brand-primary)]" /> Riwayat Pengajuan <span className="ml-auto text-[10px] font-medium text-[var(--text-soft)]">{visible.length} data</span></div>
      {requests.error && <div role="alert" className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]">{requests.error} <button type="button" onClick={() => void requests.reload()} className="ml-2 font-bold underline">Coba lagi</button></div>}
      {requests.loading ? <p className="py-6 text-center text-xs text-[var(--text-soft)]">Memuat pengajuan…</p> : !requests.error && visible.length ? <div className="space-y-2">{visible.map((item) => <EmployeeRequestRow key={item.id} item={item} />)}</div> : !requests.error ? <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-7 text-center"><p className="text-xs font-bold">{requests.items.length ? 'Tidak ada pengajuan pada status ini' : 'Belum ada pengajuan'}</p><p className="mt-1 text-[10px] text-[var(--text-soft)]">Pengajuan yang dibuat akan tampil di sini.</p></div> : null}
    </GlassCard>
    <BaseModal open={formOpen} onClose={() => { if (!requests.saving) resetForm(); }} title="Buat Pengajuan" subtitle="Lengkapi detail permintaan untuk dikirim ke atasan." size="md" scroll="modal" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" disabled={requests.saving} onClick={resetForm}>Batal</ActionButton><ActionButton variant="primary" disabled={!isValid} onClick={() => setConfirmOpen(true)}>Lanjutkan</ActionButton></div>}>
      <div className="space-y-4">
        <SearchableSelect label="Jenis Pengajuan" required value={type} options={REQUEST_TYPES.map(({ value, label }) => ({ value, label }))} onChange={(value) => setType(value as EmployeeRequestType)} placeholder="Pilih jenis pengajuan" />
        <DatePicker label={type === 'CUTI' ? 'Tanggal Cuti' : 'Tanggal Pengajuan'} required value={date} onChange={setDate} />
        {type === 'OVERTIME' && <div className="grid grid-cols-2 gap-3"><label className="space-y-1 text-[10px] font-semibold">Mulai<input type="text" inputMode="numeric" autoComplete="off" maxLength={5} placeholder="HH:MM" value={startTime} onChange={(event) => setStartTime(formatClockInput(event.target.value))} className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 text-xs" /><span className="block text-[9px] font-normal text-[var(--text-soft)]">Format 24 jam · 00:00–23:59</span></label><label className="space-y-1 text-[10px] font-semibold">Selesai<input type="text" inputMode="numeric" autoComplete="off" maxLength={5} placeholder="HH:MM" value={endTime} onChange={(event) => setEndTime(formatClockInput(event.target.value))} className="h-10 w-full rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 text-xs" /><span className="block text-[9px] font-normal text-[var(--text-soft)]">Format 24 jam · 00:00–23:59</span></label></div>}
        <TextAreaInput label="Alasan" required value={reason} onChange={(value) => setReason(String(value))} placeholder="Jelaskan keperluan pengajuan" />
      </div>
    </BaseModal>
    <BaseModal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="Kirim pengajuan?" subtitle={`${REQUEST_TYPES.find((item) => item.value === type)?.label ?? ''} · ${date ?? 'Tanggal belum dipilih'}`} size="sm" footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" onClick={() => setConfirmOpen(false)}>Kembali</ActionButton><ActionButton variant="primary" loading={requests.saving} onClick={() => void submit()}>Kirim</ActionButton></div>}><p className="text-xs text-[var(--text-soft)]">Pengajuan akan diteruskan ke alur persetujuan perusahaan.</p></BaseModal>
    <BaseModal open={Boolean(notice)} onClose={() => setNotice(null)} title={notice?.title} size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setNotice(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{notice?.description}</p></BaseModal>
  </div>;
}
