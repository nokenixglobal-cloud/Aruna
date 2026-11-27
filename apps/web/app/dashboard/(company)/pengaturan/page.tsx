"use client";

import {
  Bell,
  FileClock,
  FileText,
  KeyRound,
  Settings2,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

const COMPANY_SETTINGS = [
  { label: "Audit Log", desc: "Telusuri aktivitas pengguna, perubahan data, dan kebijakan audit.", href: "/dashboard/pengaturan/audit-log", icon: FileClock },
  { label: "Format Dokumen", desc: "Pilih dan sesuaikan format dokumen yang dipakai perusahaan.", href: "/dashboard/pengaturan/format-dokumen", icon: FileText },
  { label: "Keamanan", desc: "Kelola autentikasi, sesi, pembatasan akses, dan tindakan sensitif.", href: "/dashboard/pengaturan/keamanan", icon: ShieldCheck },
  { label: "Notifikasi", desc: "Atur pemberitahuan approval, keamanan, dan dokumen.", href: "/dashboard/pengaturan/notifikasi", icon: Bell },
  { label: "Sistem", desc: "Atur preferensi perusahaan, branding, template, dan format angka.", href: "/dashboard/pengaturan/system", icon: Settings2 },
  { label: "Pengguna & Akses", desc: "Kelola akun anggota, role, jabatan, dan izin menu company maupun unit.", href: "/dashboard/pengaturan/team-access", icon: UsersRound },
];

export default function CompanySettingsPage() {
  return (
    <main className="space-y-6 px-2 pb-24 text-[var(--fg)]">
      <PageHeader
        title="Pengaturan Perusahaan"
        subtitle="Kelola tata kelola, keamanan, dokumen, notifikasi, dan akses pengguna perusahaan."
        icon={<Settings2 size={24} />}
        gradient
        className="mt-6"
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard icon={Settings2} label="Area Pengaturan" value={String(COMPANY_SETTINGS.length)} />
        <SummaryCard icon={FileClock} label="Kategori Audit" value="4" />
        <SummaryCard icon={KeyRound} label="Kontrol Keamanan" value="5" />
        <SummaryCard icon={Bell} label="Kategori Notifikasi" value="3" />
      </div>

      <GlassCard className="p-5">
        <div className="mb-4 flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--primary)]">
            <Settings2 size={16} />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Area Pengaturan Company</h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-soft)]">Pilih area yang ingin dikelola.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {COMPANY_SETTINGS.map((item) => (
            <QuickAction key={item.href} href={item.href} icon={item.icon} label={item.label} variant="secondary" />
          ))}
        </div>
      </GlassCard>

      <GlassCard className="space-y-3 p-5">
        <h3 className="text-sm font-semibold">Ruang Lingkup</h3>
        <p className="text-xs leading-5 text-[var(--text-soft)]">
          Menu ini berisi pengaturan untuk company. Akun anggota dan hak aksesnya dikelola di Pengguna & Akses, sedangkan pengaturan keuangan tetap berada di menu Pengaturan Keuangan.
        </p>
      </GlassCard>
    </main>
  );
}
