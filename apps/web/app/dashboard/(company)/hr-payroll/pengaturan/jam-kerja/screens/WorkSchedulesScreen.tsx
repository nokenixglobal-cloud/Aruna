//================================================================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\jam-kerja\screens\WorkSchedulesScreen.tsx
//================================================================================================
'use client';

import { useState } from 'react';
import { AlertCircle, ArrowLeft, Building2, Clock3, RotateCcw, Settings2, Store } from 'lucide-react';
import { useRouter } from 'next/navigation';
import PageHeader from '@/components/ui/common/PageHeader';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import ActionButton from '@/components/ui/buttons/ActionButton';
import BaseModal from '@/components/modals/BaseModal';
import { useWorkSchedules } from '../hooks/useWorkSchedules';
import { WorkScheduleCard } from '../components/WorkScheduleCard';
import { WorkScheduleDrawer, type WorkScheduleTarget } from '../components/WorkScheduleDrawer';
import type { WorkSchedule } from '../types/workSchedule';
import { createDefaultWorkSchedule } from '../utils/workSchedule';

export function WorkSchedulesScreen() {
  const router = useRouter();
  const schedules = useWorkSchedules();
  const [activeTarget, setActiveTarget] = useState<WorkScheduleTarget | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const companySchedule = schedules.data?.company_schedule ?? createDefaultWorkSchedule();
  const companyName = schedules.data?.company_name || 'Company';
  const units = schedules.data?.units ?? [];
  const inheritedCount = units.filter((unit) => unit.inherits_company).length;
  const customCount = units.length - inheritedCount;

  const openCompanyDrawer = () => setActiveTarget({
    id: 'company',
    name: companyName,
    scope: 'company',
    schedule: companySchedule,
    configured: Boolean(schedules.data?.company_configured),
    inheritsCompany: false,
  });

  const openUnitDrawer = (unit: (typeof units)[number]) => setActiveTarget({
    id: unit.unit_uuid,
    name: unit.unit_name,
    scope: 'unit',
    schedule: unit.schedule,
    configured: unit.configured,
    inheritsCompany: unit.inherits_company,
  });

  const saveTarget = async (schedule: WorkSchedule, inherit: boolean) => {
    if (!activeTarget) return;
    const target = activeTarget;
    if (target.scope === 'company') await schedules.save('company', schedule);
    else await schedules.save(target.id, inherit ? undefined : schedule, inherit);
    setActiveTarget(null);
    setNotice(inherit ? `${target.name} sekarang mengikuti jadwal company.` : `Jadwal kerja ${target.name} berhasil disimpan.`);
  };

  return <main className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Jam Kerja" subtitle="Atur jadwal kerja default company dan jadwal khusus setiap unit." icon={<Clock3 size={22} />} className="mt-5" actions={<ActionButton variant="outline" icon={ArrowLeft} onClick={() => router.push('/dashboard/hr-payroll/pengaturan')}>Kembali</ActionButton>} />

    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={Building2} label="Jadwal Company" value={schedules.data?.company_configured ? 'Diatur' : 'Default'} tone={schedules.data?.company_configured ? 'success' : 'info'} />
      <SummaryCard icon={Store} label="Unit Usaha" value={units.length} />
      <SummaryCard icon={RotateCcw} label="Mengikuti Company" value={inheritedCount} tone="info" />
      <SummaryCard icon={Settings2} label="Jadwal Khusus Unit" value={customCount} tone="warning" />
    </div>

    <section className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Clock3 size={16} /></div>
        <div className="min-w-0"><h2 className="text-sm font-bold">Lingkup Jadwal Kerja</h2><p className="mt-0.5 text-[10px] leading-4 text-[var(--text-soft)]">Pilih card Company atau unit untuk membuka form pengaturan. Unit dapat mengikuti jadwal company atau memakai jadwal sendiri.</p></div>
      </div>

      {schedules.error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3 text-xs text-[var(--danger)]"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>{schedules.error}</span><button type="button" onClick={() => void schedules.reload()} className="ml-auto font-bold underline">Muat ulang</button></div>}
      {schedules.loading ? <p className="py-8 text-center text-xs text-[var(--text-soft)]">Memuat jadwal kerja…</p> : <div className="grid grid-cols-1 gap-3">
        <WorkScheduleCard name={companyName} scope="company" schedule={companySchedule} configured={Boolean(schedules.data?.company_configured)} expanded={expandedCardId === 'company'} onToggle={() => setExpandedCardId((current) => current === 'company' ? null : 'company')} onEdit={openCompanyDrawer} />
        {units.map((unit) => <WorkScheduleCard key={unit.unit_uuid} name={unit.unit_name} scope="unit" schedule={unit.schedule} configured={unit.configured} inheritsCompany={unit.inherits_company} expanded={expandedCardId === unit.unit_uuid} onToggle={() => setExpandedCardId((current) => current === unit.unit_uuid ? null : unit.unit_uuid)} onEdit={() => openUnitDrawer(unit)} />)}
        {!units.length && <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-4 text-[10px] leading-4 text-[var(--text-soft)]">Company belum memiliki unit usaha. Jadwal default company tetap dapat diatur dari card Company.</div>}
      </div>}

    </section>

    <div className="flex items-start gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3 text-[10px] leading-4 text-[var(--text-soft)]"><Settings2 size={14} className="mt-0.5 shrink-0 text-[var(--primary)]" /><p><strong className="text-[var(--fg)]">Jadwal kerja berbeda dari jam operasional.</strong> Jam buka unit tetap dikelola di Profil Unit Usaha. Jadwal pada halaman ini mengikuti penempatan karyawan.</p></div>

    {activeTarget && <WorkScheduleDrawer key={`${activeTarget.scope}:${activeTarget.id}`} target={activeTarget} companySchedule={companySchedule} saving={schedules.saving} onClose={() => { if (!schedules.saving) setActiveTarget(null); }} onSave={saveTarget} />}
    <BaseModal open={Boolean(notice)} onClose={() => setNotice(null)} title="Pengaturan tersimpan" size="sm" footer={<div className="flex justify-end"><ActionButton variant="primary" onClick={() => setNotice(null)}>Mengerti</ActionButton></div>}><p className="text-sm text-[var(--text-soft)]">{notice}</p></BaseModal>
  </main>;
}
