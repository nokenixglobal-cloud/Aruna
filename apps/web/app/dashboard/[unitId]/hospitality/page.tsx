//==============================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\hospitality\page.tsx
//==============================================================

"use client";

import { useParams } from "next/navigation";
import {
  Building2,
  BedDouble,
  Hotel,
  LogIn,
  Users,
  Sparkles,
  ConciergeBell,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD HOSPITALITY / HOTEL                                       */
/* ========================================================================= */

export default function HospitalityDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/hospitality`;

  const MENU = [
    { label: "Properti Hotel", href: `${ROOT}/properti`, icon: Building2 },
    { label: "Tipe Kamar", href: `${ROOT}/tipe-kamar`, icon: BedDouble },
    { label: "Kamar & Reservasi", href: `${ROOT}/reservasi`, icon: Hotel },
    { label: "Check-In / Check-Out", href: `${ROOT}/checkin`, icon: LogIn },
    { label: "Tamu", href: `${ROOT}/tamu`, icon: Users },
    { label: "Housekeeping", href: `${ROOT}/housekeeping`, icon: Sparkles },
    { label: "Layanan Hotel", href: `${ROOT}/layanan`, icon: ConciergeBell },
    { label: "Invoice & Pembayaran", href: `${ROOT}/pembayaran`, icon: ReceiptText },
    { label: "Laporan Hotel", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan Hotel", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Hospitality / Hotel"
        subtitle="Pusat kendali operasional reservasi, kamar, tamu, layanan, dan keuangan hotel"
        icon={<Hotel size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={BedDouble} label="Kamar Aktif" value="Terkelola" />
        <SummaryCard icon={Users} label="Tamu Menginap" value="Tercatat" />
        <SummaryCard icon={ReceiptText} label="Pembayaran" value="Normal" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Hotel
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
          Ruang Lingkup Operasional Hospitality
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Properti Hotel mengelola data gedung, lantai, dan struktur properti.</li>
          <li>• Tipe Kamar mengatur klasifikasi kamar dan fasilitasnya.</li>
          <li>• Kamar & Reservasi mencatat pemesanan kamar dan ketersediaan.</li>
          <li>• Check-In / Check-Out mengelola proses kedatangan dan kepulangan tamu.</li>
          <li>• Tamu menyimpan data pengunjung serta riwayat menginap.</li>
          <li>• Housekeeping mengatur kebersihan dan status kamar.</li>
          <li>• Layanan Hotel mencatat layanan tambahan seperti laundry atau room service.</li>
          <li>• Invoice & Pembayaran mengelola tagihan dan transaksi tamu.</li>
          <li>• Laporan Hotel menampilkan performa okupansi dan keuangan.</li>
          <li>• Pengaturan Hotel berisi konfigurasi sistem unit hospitality.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Hotel size={14} />
          Semua modul saling terhubung dalam alur operasional bisnis hospitality.
        </div>
      </GlassCard>
    </div>
  );
}
