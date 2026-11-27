//==================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\components\WorkScheduleDrawer.tsx
//==================================================================================================
'use client';

import { useState } from 'react';
import { AlertCircle, Building2, Check, Store } from 'lucide-react';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import { WorkScheduleEditor } from './WorkScheduleEditor';
import type { WorkSchedule } from '../types/workSchedule';
import { copyWorkSchedule, isWorkScheduleValid } from '../utils/workSchedule';

export type WorkScheduleTarget = {
  id: string;
  name: string;
  scope: 'company' | 'unit';
  schedule: WorkSchedule;
  configured: boolean;
  inheritsCompany: boolean;
};

type Props = {
  target: WorkScheduleTarget;
  companySchedule: WorkSchedule;
  saving: boolean;
  onClose: () => void;
  onSave: (schedule: WorkSchedule, inherit: boolean) => Promise<void>;
};

export function WorkScheduleDrawer({ target, companySchedule, saving, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(() => copyWorkSchedule(target.schedule));
  const [inherit, setInherit] = useState(target.scope === 'unit' && target.inheritsCompany);
  const [error, setError] = useState<string | null>(null);
  const isCompany = target.scope === 'company';
  const unchangedInheritance = target.scope === 'unit' && target.inheritsCompany && inherit;
  const Icon = isCompany ? Building2 : Store;

  const submit = async () => {
    setError(null);
    if (!inherit && !isWorkScheduleValid(draft)) {
      setError('Setiap shift harus memiliki setidaknya satu hari kerja dengan jam yang valid.');
      return;
    }
    try { await onSave(draft, inherit); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Jadwal kerja gagal disimpan.'); }
  };

  const handleInheritChange = (checked: boolean) => {
    setInherit(checked);
    if (!checked) setDraft(copyWorkSchedule(companySchedule));
  };

  return <Drawer
    open
    onClose={onClose}
    size="md"
    title={`Jam Kerja ${isCompany ? 'Company' : 'Unit'}`}
    description={`Atur jadwal kerja untuk ${target.name}.`}
    closeOnOverlayClick={!saving}
    closeOnEscape={!saving}
    footer={<div className="flex justify-end gap-2"><ActionButton variant="secondary" disabled={saving} onClick={onClose}>Batal</ActionButton><ActionButton variant="primary" loading={saving} disabled={saving || unchangedInheritance} onClick={() => void submit()}>{inherit ? 'Gunakan Jadwal Company' : 'Simpan Jadwal'}</ActionButton></div>}
  >
    <div className="space-y-5 p-2 sm:p-3">
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Icon size={18} /></div>
        <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--text-soft)]">{isCompany ? 'Lingkup company' : 'Penempatan unit'}</p><p className="mt-1 text-sm font-bold">{target.name}</p><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Jadwal ini menjadi acuan untuk karyawan yang ditempatkan di lingkup ini.</p></div>
      </div>

      {!isCompany && <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3.5">
        <input type="checkbox" checked={inherit} onChange={(event) => handleInheritChange(event.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--brand-primary)]" />
        <span className="min-w-0"><span className="flex items-center gap-1.5 text-xs font-semibold"><Check size={13} className="text-[var(--primary)]" /> Ikuti jadwal company</span><span className="mt-1 block text-[10px] leading-4 text-[var(--text-soft)]">Unit menggunakan jam kerja default company. Matikan untuk membuat jadwal khusus.</span></span>
      </label>}

      {inherit && <div className="rounded-xl border border-[var(--brand-primary)]/15 bg-[var(--brand-primary-soft)] p-3 text-[10px] leading-4 text-[var(--text-soft)]">Jadwal company saat ini: {companySchedule.shifts.length} shift, {companySchedule.shifts.reduce((total, shift) => total + shift.days.filter((day) => day.enabled).length, 0)} penempatan hari kerja, toleransi {companySchedule.grace_period_minutes} menit.</div>}

      <div className={inherit ? 'pointer-events-none opacity-45' : ''}>
        <WorkScheduleEditor value={draft} disabled={saving || inherit} onChange={setDraft} />
      </div>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</div>}
    </div>
  </Drawer>;
}
