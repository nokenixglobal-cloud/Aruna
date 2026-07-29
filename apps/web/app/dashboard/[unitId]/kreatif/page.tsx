//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\kreatif\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  FolderKanban,
  Users,
  Lightbulb,
  Video,
  Palette,
  FolderArchive,
  CalendarClock,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD MEDIA & KREATIF                                            */
/* ========================================================================= */

export default function KreatifDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/kreatif`;

  const MENU = [
    { label: "Proyek", href: `${ROOT}/proyek`, icon: FolderKanban },
    { label: "Klien", href: `${ROOT}/klien`, icon: Users },
    { label: "Brief & Konsep", href: `${ROOT}/brief`, icon: Lightbulb },
    { label: "Produksi Konten", href: `${ROOT}/produksi`, icon: Video },
    { label: "Tim Kreatif", href: `${ROOT}/tim`, icon: Palette },
    { label: "Asset & File", href: `${ROOT}/asset`, icon: FolderArchive },
    { label: "Penjadwalan", href: `${ROOT}/jadwal`, icon: CalendarClock },
    { label: "Invoice & Pembayaran", href: `${ROOT}/pembayaran`, icon: ReceiptText },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan Media", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Media & Kreatif"
        subtitle="Pusat kendali proyek kreatif, produksi konten, tim, dan keuangan"
        icon={<Lightbulb size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={FolderKanban} label="Proyek Aktif" value="Berjalan" />
        <SummaryCard icon={Users} label="Klien" value="Terkelola" />
        <SummaryCard icon={ReceiptText} label="Pembayaran" value="Tercatat" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Media Kreatif
        </h2>

        <div className="flex flex-wrap gap-3">
          {MENU.map((m, i) => (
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

      {/* ================= DESKRIPSI RUANG LINGKUP ================= */}
      <GlassCard className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Ruang Lingkup Operasional Media & Kreatif
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Proyek mengelola daftar pekerjaan kreatif yang sedang berjalan.</li>
          <li>• Klien menyimpan data klien dan histori kerja sama.</li>
          <li>• Brief & Konsep mengatur ide, konsep, dan kebutuhan proyek.</li>
          <li>• Produksi Konten mencatat proses pembuatan materi kreatif.</li>
          <li>• Tim Kreatif mengatur anggota tim dan pembagian tugas.</li>
          <li>• Asset & File menyimpan seluruh file dan materi proyek.</li>
          <li>• Penjadwalan mengelola timeline produksi dan deadline.</li>
          <li>• Invoice & Pembayaran mencatat penagihan jasa kreatif.</li>
          <li>• Laporan menampilkan performa proyek dan keuangan.</li>
          <li>• Pengaturan Media berisi konfigurasi sistem unit kreatif.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Lightbulb size={14} />
          Semua modul terintegrasi dalam alur kerja industri kreatif.
        </div>
      </GlassCard>
    </div>
  );
}
