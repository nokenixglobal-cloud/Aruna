//===============================================================
//apps\web\app\dashboard\(company)\hr-payroll\pengaturan\page.tsx
//===============================================================
'use client';

import { Clock3, Coins, Settings2 } from 'lucide-react';
import PageHeader from '@/components/ui/common/PageHeader';
import SummaryCard from '@/components/ui/cards/SummaryCard';
import QuickAction from '@/components/ui/buttons/QuickAction';
import GlassCard from '@/components/ui/cards/GlassCard';

const SETTINGS = [
  { label: 'Jam Kerja', desc: 'Jadwal default company dan jadwal khusus unit usaha.', href: '/dashboard/hr-payroll/pengaturan/jam-kerja', icon: Clock3 },
  { label: 'Gaji Karyawan', desc: 'Gaji pokok dan komponen penghasilan berdasarkan jabatan Company.', href: '/dashboard/hr-payroll/pengaturan/gaji-karyawan', icon: Coins },
];

export default function HrdSettingsPage() {
  return <main className="space-y-5 px-2 pb-24 text-[var(--fg)]">
    <PageHeader title="Pengaturan HR & Payroll" subtitle="Kelola kebijakan kerja dan penggajian perusahaan." icon={<Settings2 size={22} />} className="mt-5" />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <SummaryCard icon={Settings2} label="Area Pengaturan" value={SETTINGS.length} />
      <SummaryCard icon={Clock3} label="Jadwal Kerja" value="Company & Unit" tone="info" />
    </div>
    <GlassCard className="space-y-4 p-4 sm:p-5">
      <div className="flex items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]"><Settings2 size={16} /></div><div><h2 className="text-sm font-bold">Kebijakan HR & Payroll</h2><p className="mt-0.5 text-[10px] text-[var(--text-soft)]">Pilih pengaturan yang ingin dikelola.</p></div></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SETTINGS.map((item) => <div key={item.href} className="space-y-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] p-3"><QuickAction href={item.href} icon={item.icon} label={item.label} variant="secondary" /><p className="px-1 text-[10px] leading-4 text-[var(--text-soft)]">{item.desc}</p></div>)}
      </div>
    </GlassCard>
  </main>;
}
