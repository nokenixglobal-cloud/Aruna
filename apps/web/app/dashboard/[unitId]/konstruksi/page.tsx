//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\konstruksi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  HardHat,
  FolderKanban,
  Layers,
  Calculator,
  FileText,
  Activity,
  Users,
  
  Wrench,
  Truck,
  Wallet,
  ShieldCheck,
  ClipboardCheck,
  BarChart3,
  Settings,
  Wallet2,
  Brackets,
  BinaryIcon,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD KONSTRUKSI                                                 */
/* ========================================================================= */

export default function KonstruksiDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/konstruksi`;

  const MENU = [
    { label: "Proyek", href: `${ROOT}/proyek`, icon: FolderKanban },
    { label: "Paket Pekerjaan", href: `${ROOT}/paket`, icon: Layers },
    { label: "RAB & Anggaran", href: `${ROOT}/rab`, icon: Calculator },
    { label: "Kontrak & Dokumen", href: `${ROOT}/kontrak`, icon: FileText },
    { label: "Progress", href: `${ROOT}/progress`, icon: Activity },
    { label: "Tenaga Kerja", href: `${ROOT}/tenaga-kerja`, icon: Users },
    { label: "Material", href: `${ROOT}/material`, icon: BinaryIcon },
    { label: "Peralatan", href: `${ROOT}/peralatan`, icon: Wrench },
    { label: "Vendor", href: `${ROOT}/vendor`, icon: Truck },
    { label: "Termin", href: `${ROOT}/termin`, icon: Wallet },
    { label: "Retensi", href: `${ROOT}/retensi`, icon: ShieldCheck },
    { label: "Serah Terima", href: `${ROOT}/serah-terima`, icon: ClipboardCheck },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Konstruksi"
        subtitle="Pusat kendali proyek konstruksi, anggaran, progres, sumber daya, dan keuangan proyek"
        icon={<HardHat size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={FolderKanban} label="Proyek Aktif" value="Berjalan" />
        <SummaryCard icon={Activity} label="Progress Proyek" value="Terpantau" />
        <SummaryCard icon={Wallet} label="Termin Pembayaran" value="Terkontrol" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Konstruksi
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
          Ruang Lingkup Operasional Konstruksi
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Proyek mengelola daftar proyek konstruksi yang sedang berjalan.</li>
          <li>• Paket Pekerjaan mengatur pembagian pekerjaan dalam proyek.</li>
          <li>• RAB & Anggaran menghitung rencana biaya proyek.</li>
          <li>• Kontrak & Dokumen menyimpan dokumen legal dan administrasi proyek.</li>
          <li>• Progress memantau perkembangan pekerjaan lapangan.</li>
          <li>• Tenaga Kerja mengelola pekerja dan tim proyek.</li>
          <li>• Material mencatat penggunaan bahan bangunan.</li>
          <li>• Peralatan mengatur alat kerja proyek.</li>
          <li>• Vendor menyimpan data pemasok dan mitra kerja.</li>
          <li>• Termin mengelola tahapan pembayaran proyek.</li>
          <li>• Retensi mencatat dana jaminan proyek.</li>
          <li>• Serah Terima mengelola proses penyelesaian proyek.</li>
          <li>• Laporan menampilkan performa proyek dan keuangan.</li>
          <li>• Pengaturan berisi konfigurasi sistem unit konstruksi.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <HardHat size={14} />
          Semua modul terintegrasi dalam alur manajemen proyek konstruksi.
        </div>
      </GlassCard>
    </div>
  );
}
