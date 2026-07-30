//====================================================
// apps\web\app\dashboard\(company)\pengaturan\page.tsx
//====================================================

"use client";

import {
  Settings,
  Brush,
  LayoutGrid,
  FileText,
  Bell,
  PlugZap,
  Shield,
  Info,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU                                                                      */
/* ========================================================================= */

const PENGATURAN_MENU = [
  {
    label: "Branding",
    desc: "Logo, warna, tema, font & identitas visual sistem.",
    href: "/dashboard/pengaturan/branding",
    icon: Brush,
  },
  {
    label: "Modul",
    desc: "Aktivasi fitur dan modul aplikasi.",
    href: "/dashboard/pengaturan/modul",
    icon: LayoutGrid,
  },
  {
    label: "Legal",
    desc: "Terms, Privacy Policy & kebijakan sistem.",
    href: "/dashboard/pengaturan/legal",
    icon: FileText,
  },
  {
    label: "Notifikasi",
    desc: "Email, WhatsApp & notifikasi internal.",
    href: "/dashboard/pengaturan/notifikasi",
    icon: Bell,
  },
  {
    label: "Integrasi",
    desc: "API, Webhook & layanan pihak ketiga.",
    href: "/dashboard/pengaturan/integrasi",
    icon: PlugZap,
  },
  {
    label: "Audit & Keamanan",
    desc: "Log aktivitas, keamanan & kontrol akses.",
    href: "/dashboard/pengaturan/audit",
    icon: Shield,
  },
];

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function PengaturanUtamaPage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pengaturan Sistem"
        subtitle="Kontrol penuh terhadap konfigurasi, keamanan, dan perilaku sistem"
        icon={<Settings size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={Brush} label="Branding" value="Aktif" />
        <SummaryCard icon={LayoutGrid} label="Modul" value="Terkontrol" />
        <SummaryCard icon={Shield} label="Keamanan" value="Aman" />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Pengaturan
        </h2>

        <div className="flex flex-wrap gap-3">
          {PENGATURAN_MENU.map((m, i) => (
            <QuickAction
              key={m.href}
              href={m.href}
              icon={m.icon}
              label={m.label}
              variant={i === 0 ? "primary" : "secondary"}
            />
          ))}
        </div>
      </GlassCard>

      {/* ================= DETAIL & REDAKSI ================= */}
      <GlassCard className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Info size={16} />
          Keterangan & Ruang Lingkup Pengaturan
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• <b>Branding Sistem</b> mengatur identitas visual yang berlaku di seluruh aplikasi.</li>
          <li>• <b>Modul Aplikasi</b> menentukan fitur mana yang aktif sesuai kebutuhan bisnis.</li>
          <li>• <b>Legal & Kebijakan</b> menjadi dasar hukum penggunaan sistem oleh pengguna.</li>
          <li>• <b>Notifikasi</b> mengelola seluruh komunikasi sistem ke pengguna.</li>
          <li>• <b>Integrasi</b> memungkinkan koneksi dengan layanan eksternal.</li>
          <li>• <b>Audit & Keamanan</b> mencatat aktivitas dan melindungi sistem dari penyalahgunaan.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Settings size={14} />
          Seluruh pengaturan bersifat real-time dan memengaruhi seluruh modul sistem.
        </div>
      </GlassCard>

    </div>
  );
}
