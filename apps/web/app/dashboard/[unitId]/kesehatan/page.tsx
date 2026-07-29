//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\kesehatan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  HeartPulse,
  User,
  ClipboardPlus,
  ListOrdered,
  Stethoscope,
  Users,
  FileText,
  Pill,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD KESEHATAN / KLINIK                                         */
/* ========================================================================= */

export default function KesehatanDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/kesehatan`;

  const MENU = [
    { label: "Pasien", href: `${ROOT}/pasien`, icon: User },
    { label: "Pendaftaran", href: `${ROOT}/pendaftaran`, icon: ClipboardPlus },
    { label: "Antrian", href: `${ROOT}/antrian`, icon: ListOrdered },
    { label: "Layanan Medis", href: `${ROOT}/layanan`, icon: Stethoscope },
    { label: "Dokter & Tenaga Medis", href: `${ROOT}/tenaga-medis`, icon: Users },
    { label: "Rekam Medis", href: `${ROOT}/rekam-medis`, icon: FileText },
    { label: "Obat & Farmasi", href: `${ROOT}/farmasi`, icon: Pill },
    { label: "Pembayaran", href: `${ROOT}/pembayaran`, icon: ReceiptText },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan Klinik", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Kesehatan / Klinik"
        subtitle="Pusat kendali pasien, layanan medis, rekam medis, farmasi, dan keuangan klinik"
        icon={<HeartPulse size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={User} label="Pasien" value="Tercatat" />
        <SummaryCard icon={Stethoscope} label="Layanan Medis" value="Aktif" />
        <SummaryCard icon={ReceiptText} label="Pembayaran" value="Normal" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Klinik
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
          Ruang Lingkup Operasional Klinik / Kesehatan
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Pasien menyimpan data identitas pasien.</li>
          <li>• Pendaftaran mengelola registrasi pasien yang datang.</li>
          <li>• Antrian mengatur urutan pelayanan pasien.</li>
          <li>• Layanan Medis mencatat tindakan dan layanan kesehatan.</li>
          <li>• Dokter & Tenaga Medis mengatur data tenaga kesehatan.</li>
          <li>• Rekam Medis menyimpan riwayat pemeriksaan pasien.</li>
          <li>• Obat & Farmasi mengelola stok dan penggunaan obat.</li>
          <li>• Pembayaran mencatat transaksi layanan medis.</li>
          <li>• Laporan menampilkan performa layanan dan keuangan klinik.</li>
          <li>• Pengaturan Klinik berisi konfigurasi sistem unit kesehatan.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <HeartPulse size={14} />
          Semua modul terintegrasi dalam alur operasional layanan kesehatan.
        </div>
      </GlassCard>
    </div>
  );
}
