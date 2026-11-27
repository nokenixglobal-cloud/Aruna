"use client";

import {
  FileSearch,
  Globe,
  KeyRound,
  LockKeyhole,
  Shield,
  Smartphone,
} from "lucide-react";
import PageHeader from "@/components/ui/common/PageHeader";
import SettingsGroup from "@/components/ui/common/SettingsGroup";
import SummaryCard from "@/components/ui/cards/SummaryCard";

const SECURITY_ITEMS = [
  {
    title: "Password & Autentikasi",
    description: "Atur kebijakan password, autentikasi berlapis, dan sesi pengguna.",
    href: "/dashboard/pengaturan/keamanan/password",
    icon: KeyRound,
  },
  {
    title: "Sesi & Perangkat",
    description: "Pantau sesi login anggota dan akhiri sesi yang tidak dikenali.",
    href: "/dashboard/pengaturan/keamanan/sessions",
    icon: Smartphone,
  },
  {
    title: "Pembatasan Akses",
    description: "Kelola aturan akses berdasarkan jabatan, waktu, perangkat, dan IP.",
    href: "/dashboard/pengaturan/keamanan/access-rules",
    icon: Globe,
  },
  {
    title: "Audit & Aktivitas",
    description: "Lihat catatan perubahan dan aktivitas pengguna dalam Company.",
    href: "/dashboard/pengaturan/keamanan/audit-log",
    icon: FileSearch,
  },
];

export default function KeamananSettingsPage() {
  return (
    <div className="space-y-6 pb-24">
      <PageHeader
        title="Pengaturan Keamanan"
        subtitle="Kelola perlindungan akun, sesi anggota, pembatasan akses, dan jejak aktivitas Company."
        icon={Shield}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <SummaryCard
          icon={<LockKeyhole size={20} />}
          title="Modul keamanan"
          value={SECURITY_ITEMS.length}
          description="Pintasan pengaturan yang tersedia"
          tone="info"
          variant="glass"
        />
        <SummaryCard
          icon={<Shield size={20} />}
          title="Cakupan"
          value="Company"
          description="Pengaturan mengikuti Company yang sedang aktif"
          tone="success"
          variant="glass"
        />
      </div>

      <SettingsGroup
        title="Keamanan Company"
        description="Pilih pengaturan yang ingin dikelola."
        icon={Shield}
        items={SECURITY_ITEMS}
      />
    </div>
  );
}
