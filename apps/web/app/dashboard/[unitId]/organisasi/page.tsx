//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  PawPrint,
  HeartPulse,
  Wheat,
  ClipboardList,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* DASHBOARD UNIT USAHA PETERNAKAN                                           */
/* ========================================================================= */

export default function OrganisasiDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi`;

  const MENU = [
    { label: "Dashboard", href: `${ROOT}`, icon: LayoutDashboard },
    { label: "Penjualan", href: `${ROOT}/penjualan`, icon: ShoppingCart },
    { label: "Customer", href: `${ROOT}/customer`, icon: Users },
    { label: "Populasi Ternak", href: `${ROOT}/populasi`, icon: PawPrint },
    { label: "Kesehatan", href: `${ROOT}/kesehatan`, icon: HeartPulse },
    { label: "Pakan & Supply", href: `${ROOT}/pakan`, icon: Wheat },
    { label: "Produksi", href: `${ROOT}/produksi`, icon: ClipboardList },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Peternakan"
        subtitle="Pusat kendali penjualan, operasional ternak, produksi, dan profit unit usaha"
        icon={<PawPrint size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard
          icon={ShoppingCart}
          label="Penjualan"
          value="Aktif"
        />

        <SummaryCard
          icon={PawPrint}
          label="Populasi"
          value="Terkelola"
        />

        <SummaryCard
          icon={ClipboardList}
          label="Produksi"
          value="Berjalan"
        />

        <SummaryCard
          icon={BarChart3}
          label="Profit"
          value="Terpantau"
        />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Unit Usaha Peternakan
        </h2>

        <div className="flex flex-wrap gap-3">
          {MENU.map((m, i) => (
            <QuickAction
              key={m.href}
              href={m.href}
              icon={m.icon}
              label={m.label}
              variant={i === 1 ? "primary" : "secondary"}
            />
          ))}
        </div>
      </GlassCard>

      {/* ================= DESKRIPSI ================= */}
      <GlassCard className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Ruang Lingkup Operasional Peternakan
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Penjualan mengelola order, buyer, invoice, dan transaksi hasil ternak.</li>
          <li>• Customer menyimpan data pelanggan, reseller, dan buyer tetap.</li>
          <li>• Populasi Ternak mencatat data masuk, mutasi, dan status ternak.</li>
          <li>• Kesehatan mengatur vaksin, pemeriksaan, pengobatan, dan mortalitas.</li>
          <li>• Pakan & Supply memantau stok pakan, pembelian, dan distribusi.</li>
          <li>• Produksi mencatat telur, susu, bobot panen, atau hasil ternak lainnya.</li>
          <li>• Laporan menampilkan performa usaha, biaya, omzet, dan profit.</li>
          <li>• Pengaturan berisi konfigurasi unit usaha peternakan.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <PawPrint size={14} />
          Semua modul terhubung untuk pengelolaan bisnis peternakan modern.
        </div>
      </GlassCard>
    </div>
  );
}