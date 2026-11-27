//=======================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\components\PayrollSettingsDrawer.tsx
//=======================================================================================================
'use client';

import { useState } from 'react';
import { AlertCircle, BriefcaseBusiness, Plus, Trash2 } from 'lucide-react';
import Drawer from '@/components/Drawer';
import ActionButton from '@/components/ui/buttons/ActionButton';
import CheckboxFilterItem from '@/components/ui/forms/CheckboxFilterItem';
import TextInput from '@/components/ui/forms/TextInput';
import type { PayrollPosition, PayrollSalaryStructure, PayrollSettings } from '../types/payrollSettings';
import { clonePayrollSettings, createPayrollComponent, getPositionStructure } from '../utils/payrollSettings';

type Props = {
  position: PayrollPosition;
  settings: PayrollSettings;
  saving: boolean;
  onClose: () => void;
  onSave: (settings: PayrollSettings) => Promise<void>;
};

function amountValue(amount: number) {
  return amount > 0 ? String(amount) : '';
}

export function PayrollSettingsDrawer({ position, settings, saving, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(() => clonePayrollSettings(settings));
  const [error, setError] = useState<string | null>(null);
  const structure = getPositionStructure(draft, position.id);

  const updateStructure = (next: PayrollSalaryStructure) => {
    setDraft((current) => ({
      ...current,
      salary_structures: [
        ...current.salary_structures.filter((item) => item.jabatan_id !== position.id),
        next,
      ],
    }));
  };

  const updateBaseSalary = (value: string) => {
    updateStructure({ ...getPositionStructure(draft, position.id), base_salary: Number(value) || 0 });
  };

  const updateComponent = (id: string, patch: { name?: string; amount?: number }) => {
    const current = getPositionStructure(draft, position.id);
    updateStructure({
      ...current,
      components: current.components.map((item) => item.id === id ? { ...item, ...patch } : item),
    });
  };

  const addComponent = () => {
    const current = getPositionStructure(draft, position.id);
    updateStructure({ ...current, components: [...current.components, createPayrollComponent()] });
  };

  const removeComponent = (id: string) => {
    const current = getPositionStructure(draft, position.id);
    updateStructure({ ...current, components: current.components.filter((item) => item.id !== id) });
  };

  const updateVariable = (patch: Partial<PayrollSalaryStructure['variable_allowance']>) => {
    updateStructure({ ...getPositionStructure(draft, position.id), variable_allowance: { ...structure.variable_allowance, ...patch } });
  };

  const submit = async () => {
    setError(null);
    if (structure.components.some((item) => !item.name.trim())) { setError('Nama setiap komponen wajib diisi.'); return; }
    if (structure.base_salary < 0 || structure.components.some((item) => !Number.isFinite(item.amount) || item.amount < 0) || structure.variable_allowance.attendance_daily_rate < 0 || structure.variable_allowance.overtime_hourly_rate < 0) {
      setError('Semua nominal harus berupa angka nol atau lebih.');
      return;
    }
    try { await onSave(draft); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Pengaturan gaji gagal disimpan.'); }
  };

  return <Drawer
    open
    onClose={onClose}
    size="md"
    title="Pengaturan Gaji Jabatan"
    description="Tetapkan gaji pokok dan komponen yang menjadi acuan jabatan ini."
    closeOnOverlayClick={!saving}
    closeOnEscape={!saving}
    footer={<div className="grid w-full grid-cols-2 gap-2"><ActionButton fullWidth variant="secondary" disabled={saving} onClick={onClose}>Batal</ActionButton><ActionButton fullWidth variant="primary" loading={saving} disabled={saving} onClick={() => void submit()}>Simpan</ActionButton></div>}
  >
    <div className="space-y-5 p-2 sm:p-3">
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--brand-primary)]/20 bg-[var(--brand-primary-soft)] p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[var(--primary)]"><BriefcaseBusiness size={18} /></div>
        <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">Jabatan</p><h2 className="mt-1 truncate text-base font-bold text-[var(--fg)]">{position.name}</h2></div>
      </div>

      <section className="space-y-3">
        <div><h3 className="text-sm font-bold">Gaji Pokok</h3><p className="mt-1 text-[10px] text-[var(--text-soft)]">Nominal gaji pokok per bulan.</p></div>
        <TextInput label="Nominal Gaji Pokok per Bulan" format="thousand" inputMode="numeric" placeholder="0" value={amountValue(structure.base_salary)} onChange={updateBaseSalary} className="text-right tabular-nums" prefix="Rp" />
      </section>

      <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
        <div><h3 className="text-sm font-bold">Komponen Bulanan</h3><p className="mt-1 text-[10px] leading-4 text-[var(--text-soft)]">Tambahkan komponen custom dengan nilai tetap per bulan.</p></div>
        {structure.components.map((component, index) => <div key={component.id} className="space-y-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] p-3">
          <div className="flex items-center justify-between gap-2"><p className="text-[10px] font-bold text-[var(--text-soft)]">Komponen {index + 1}</p><button type="button" aria-label={`Hapus ${component.name || `komponen ${index + 1}`}`} onClick={() => removeComponent(component.id)} className="rounded-lg p-2 text-[var(--danger)] transition hover:bg-[var(--danger)]/10"><Trash2 size={15} /></button></div>
          <TextInput label="Nama Komponen" placeholder="Contoh: Tunjangan Transport" value={component.name} onChange={(value) => updateComponent(component.id, { name: value })} maxLength={100} />
          <TextInput label="Nominal per Bulan" format="thousand" inputMode="numeric" placeholder="0" value={amountValue(component.amount)} onChange={(value) => updateComponent(component.id, { amount: Number(value) || 0 })} className="text-right tabular-nums" prefix="Rp" />
        </div>)}
        <div className="flex justify-end"><ActionButton variant="secondary" size="xs" icon={Plus} onClick={addComponent}>Komponen</ActionButton></div>
      </section>

      <section className="space-y-3 border-t border-[var(--border-soft)] pt-4">
        <CheckboxFilterItem fullWidth size="sm" variant="soft" checked={structure.variable_allowance.enabled} onChange={(checked) => updateVariable({ enabled: checked })} label="Tunjangan Variabel" description="Nominal dihitung dari hari kerja yang memenuhi syarat dan jam lembur yang disetujui." />
        {structure.variable_allowance.enabled && <div className="space-y-3 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3">
          <TextInput label="Variabel Kehadiran (per hari hadir)" format="thousand" inputMode="numeric" placeholder="0" value={amountValue(structure.variable_allowance.attendance_daily_rate)} onChange={(value) => updateVariable({ attendance_daily_rate: Number(value) || 0 })} className="text-right tabular-nums" prefix="Rp" />
          <TextInput label="Variabel Lembur (per jam disetujui)" format="thousand" inputMode="numeric" placeholder="0" value={amountValue(structure.variable_allowance.overtime_hourly_rate)} onChange={(value) => updateVariable({ overtime_hourly_rate: Number(value) || 0 })} className="text-right tabular-nums" prefix="Rp" />
          <p className="text-[10px] leading-4 text-[var(--text-soft)]">Perhitungan aktual berjalan saat proses payroll menggunakan data kehadiran dan lembur yang disetujui.</p>
        </div>}
      </section>

      <section className="border-t border-[var(--border-soft)] pt-4">
        <CheckboxFilterItem fullWidth size="sm" variant="soft" checked={structure.taxable} onChange={(checked) => updateStructure({ ...getPositionStructure(draft, position.id), taxable: checked })} label="Objek Pajak" description="Berlaku untuk gaji pokok, komponen bulanan, dan tunjangan variabel pada jabatan ini. Potongan tidak termasuk penghasilan kena pajak." />
      </section>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" />{error}</div>}
    </div>
  </Drawer>;
}
