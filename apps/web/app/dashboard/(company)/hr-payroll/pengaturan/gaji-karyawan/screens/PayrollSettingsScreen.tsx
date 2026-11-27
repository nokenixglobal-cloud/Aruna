//======================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\gaji-karyawan\screens\PayrollSettingsScreen.tsx
//======================================================================================================
'use client';

import { useState } from 'react';
import { AlertCircle, ArrowLeft, BadgeCheck, BriefcaseBusiness, Coins, ReceiptText } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/common/PageHeader';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import ActionButton from '@/components/ui/buttons/ActionButton';
import BaseModal from '@/components/modals/BaseModal';
import { usePayrollSettings } from '../hooks/usePayrollSettings';
import { PayrollSettingsCard } from '../components/PayrollSettingsCard';
import { PayrollSettingsDrawer } from '../components/PayrollSettingsDrawer';
import { createDefaultPayrollSettings, getPositionStructure } from '../utils/payrollSettings';
import type { PayrollPosition } from '../types/payrollSettings';

export function PayrollSettingsScreen() {
  const router = useRouter();
  const payroll = usePayrollSettings();
  const [activePosition, setActivePosition] = useState<PayrollPosition | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const settings = payroll.data?.settings ?? createDefaultPayrollSettings();
  const positions = payroll.data?.positions ?? [];
  const configuredTemplateCount = positions.filter((position) => {
    const structure = getPositionStructure(settings, position.id);
    return structure.base_salary > 0 || structure.components.length > 0 || structure.variable_allowance.enabled;
  }).length;
  const fixedComponentCount = settings.salary_structures.reduce((sum, item) => sum + item.components.length, 0);
  const taxableCount = settings.salary_structures.filter((item) => item.taxable).length;

  const savePosition = async (nextSettings: typeof settings) => {
    if (!activePosition) return;
    const name = activePosition.name;
    await payroll.save(nextSettings);
    setActivePosition(null);
    setNotice(`Template gaji ${name} berhasil disimpan.`);
  };

  return <main className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Pengaturan Gaji Karyawan" subtitle="Susun gaji pokok dan komponen penghasilan berdasarkan jabatan Company." icon={<Coins size={22} />} className="mt-5" actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push('/dashboard/hr-payroll/pengaturan')}>Kembali</ActionButton>} />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={BriefcaseBusiness} label="Jabatan Aktif" value={positions.length} />
      <SummaryCard icon={BadgeCheck} label="Template Diatur" value={configuredTemplateCount} tone="success" />
      <SummaryCard icon={Coins} label="Komponen Bulanan" value={fixedComponentCount} tone="info" />
      <SummaryCard icon={ReceiptText} label="Jabatan Objek Pajak" value={taxableCount} tone="warning" />
    </div>

    <section className="space-y-4">
      <div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><BriefcaseBusiness size={16} /></div><div className="min-w-0"><h2 className="text-sm font-bold">Template Gaji per Jabatan</h2><p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">Pilih jabatan untuk mengatur gaji pokok, komponen bulanan custom, dan tunjangan variabel. Template menjadi acuan saat gaji karyawan disiapkan.</p></div></div>
      {payroll.error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{payroll.error}</span><button type="button" onClick={() => void payroll.reload()} className="ml-auto font-bold underline">Muat ulang</button></div>}
      {payroll.loading ? <p className="py-8 text-center text-xs text-[var(--text-soft)]">Memuat jabatan…</p> : positions.length ? <div className="grid grid-cols-1 gap-3">{positions.map((position) => {
        const structure = getPositionStructure(settings, position.id);
        const configured = structure.base_salary > 0 || structure.components.length > 0 || structure.variable_allowance.enabled;
        return <PayrollSettingsCard key={position.id} position={position} settings={settings} configured={configured} expanded={expandedCardId === position.id} onToggle={() => setExpandedCardId((current) => current === position.id ? null : position.id)} onEdit={() => setActivePosition(position)} />;
      })}</div> : <div className="rounded-2xl border border-dashed border-[var(--border-soft)] bg-[var(--surface-soft)] p-5 text-center"><BriefcaseBusiness size={22} className="mx-auto text-[var(--primary)]" /><h3 className="mt-2 text-sm font-bold">Belum ada jabatan aktif</h3><p className="mt-1 text-[11px] text-[var(--text-soft)]">Buat jabatan terlebih dahulu di HR & Payroll → Jabatan & Struktur. Setelah itu template gaji dapat diatur per jabatan.</p></div>}
    </section>

    <div className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-[10px] leading-4 text-[var(--text-soft)]"><Coins size={14} className="mt-0.5 shrink-0 text-[var(--primary)]" /><p><strong className="text-[var(--fg)]">Template adalah acuan gaji jabatan.</strong> Nominal final dapat disesuaikan per karyawan. Komponen variabel masih memerlukan aturan perhitungan payroll yang terhubung ke absensi/lembur.</p></div>

    {activePosition && <PayrollSettingsDrawer key={activePosition.id} position={activePosition} settings={settings} saving={payroll.saving} onClose={() => { if (!payroll.saving) setActivePosition(null); }} onSave={savePosition} />}
    <BaseModal open={Boolean(notice)} onClose={() => setNotice(null)} title="Pengaturan tersimpan" size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setNotice(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{notice}</p></BaseModal>
  </main>;
}
