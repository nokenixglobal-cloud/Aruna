//=====================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\perdagangan-retail\page.tsx
//=====================================================================

"use client";

import { useParams } from "next/navigation";
import {
  ShoppingCart,
  Store,
  RotateCcw,
  Tags,
  Users,
  Package,
  Warehouse,
  Percent,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD PERDAGANGAN / RETAIL                                      */
/* ========================================================================= */

export default function RetailDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/perdagangan-retail`;

  const MENU = [
    { label: "Kasir (POS)", href: `${ROOT}/kasir`, icon: ShoppingCart },
    { label: "Penjualan", href: `${ROOT}/penjualan`, icon: Store },
    { label: "Retur", href: `${ROOT}/retur`, icon: RotateCcw },
    { label: "Kategori", href: `${ROOT}/kategori`, icon: Tags },
    { label: "Pelanggan", href: `${ROOT}/pelanggan`, icon: Users },
    { label: "Produk", href: `${ROOT}/produk`, icon: Package },
    { label: "Stok & Gudang", href: `${ROOT}/stok`, icon: Warehouse },
    { label: "Promo & Diskon", href: `${ROOT}/promo`, icon: Percent },
    { label: "Laporan Penjualan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan Retail", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Perdagangan / Retail"
        subtitle="Pusat kendali penjualan, stok barang, pelanggan, dan keuangan usaha retail"
        icon={<Store size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={ShoppingCart} label="Transaksi Hari Ini" value="Aktif" />
        <SummaryCard icon={Package} label="Stok Barang" value="Terkontrol" />
        <SummaryCard icon={BarChart3} label="Penjualan" value="Stabil" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Retail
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
          Ruang Lingkup Operasional Perdagangan Retail
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Kasir (POS) untuk transaksi penjualan langsung ke pelanggan.</li>
          <li>• Penjualan mencatat seluruh aktivitas transaksi penjualan.</li>
          <li>• Retur mengelola pengembalian barang dari pelanggan.</li>
          <li>• Kategori mengatur pengelompokan produk.</li>
          <li>• Pelanggan menyimpan data customer dan histori pembelian.</li>
          <li>• Produk mengelola daftar barang beserta harga dan detailnya.</li>
          <li>• Stok & Gudang mengontrol persediaan dan pergerakan barang.</li>
          <li>• Promo & Diskon mengatur program potongan harga.</li>
          <li>• Laporan Penjualan menampilkan performa penjualan usaha.</li>
          <li>• Pengaturan Retail berisi konfigurasi sistem unit usaha retail.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Store size={14} />
          Semua modul terintegrasi dalam alur operasional perdagangan retail.
        </div>
      </GlassCard>
    </div>
  );
}
