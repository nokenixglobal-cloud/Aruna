//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\logistik\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Truck,
  UserCog,
  PackageCheck,
  MapPin,
  Calculator,
  Wrench,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD LOGISTIK                                                   */
/* ========================================================================= */

export default function LogistikDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/logistik`;

  const MENU = [
    { label: "Armada", href: `${ROOT}/armada`, icon: Truck },
    { label: "Driver", href: `${ROOT}/driver`, icon: UserCog },
    { label: "Pengiriman", href: `${ROOT}/pengiriman`, icon: PackageCheck },
    { label: "Tracking", href: `${ROOT}/tracking`, icon: MapPin },
    { label: "Biaya", href: `${ROOT}/biaya`, icon: Calculator },
    { label: "Perawatan", href: `${ROOT}/perawatan`, icon: Wrench },
    { label: "Invoice", href: `${ROOT}/invoice`, icon: ReceiptText },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Logistik"
        subtitle="Pusat kendali armada, pengiriman, biaya operasional, dan manajemen kendaraan"
        icon={<Truck size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={Truck} label="Armada Aktif" value="Siap Operasi" />
        <SummaryCard icon={PackageCheck} label="Pengiriman" value="Berjalan" />
        <SummaryCard icon={ReceiptText} label="Invoice" value="Tercatat" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Logistik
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
          Ruang Lingkup Operasional Logistik
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Armada mengelola data kendaraan operasional.</li>
          <li>• Driver menyimpan data pengemudi dan jadwal tugas.</li>
          <li>• Pengiriman mencatat proses distribusi barang.</li>
          <li>• Tracking memantau posisi dan status pengiriman.</li>
          <li>• Biaya menghitung pengeluaran operasional transportasi.</li>
          <li>• Perawatan mengatur servis dan kondisi kendaraan.</li>
          <li>• Invoice mengelola penagihan jasa logistik.</li>
          <li>• Laporan menampilkan performa operasional logistik.</li>
          <li>• Pengaturan berisi konfigurasi sistem unit logistik.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Truck size={14} />
          Semua modul terintegrasi dalam alur operasional distribusi dan transportasi.
        </div>
      </GlassCard>
    </div>
  );
}
