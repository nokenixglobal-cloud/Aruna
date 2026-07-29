//=================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[unitId]\cafe-resto\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  UtensilsCrossed,
  ShoppingCart,
  Package,
  ClipboardList,
  Calculator,
  Boxes,
  Percent,
  Users,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD CAFE & RESTO                                               */
/* ========================================================================= */

export default function CafeRestoDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/cafe-resto`;

  const MENU = [
    { label: "Kasir (POS)", href: `${ROOT}/kasir`, icon: ShoppingCart },
    { label: "Menu Produk", href: `${ROOT}/menu-produk`, icon: UtensilsCrossed },
    { label: "Pesanan", href: `${ROOT}/pesanan`, icon: ClipboardList },
    { label: "Job Costing", href: `${ROOT}/job-costing`, icon: Calculator },
    { label: "Manajemen Stok", href: `${ROOT}/manajemen-stok`, icon: Boxes },
    { label: "Promo", href: `${ROOT}/promo`, icon: Percent },
    { label: "Pelanggan", href: `${ROOT}/pelanggan`, icon: Users },
    { label: "Invoice & Pembayaran", href: `${ROOT}/pembayaran`, icon: ReceiptText },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Cafe & Resto"
        subtitle="Pusat kendali operasional penjualan, produksi, stok, dan keuangan usaha F&B"
        icon={<UtensilsCrossed size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={ShoppingCart} label="Transaksi Hari Ini" value="Aktif" />
        <SummaryCard icon={Boxes} label="Stok Bahan" value="Terkontrol" />
        <SummaryCard icon={ReceiptText} label="Pembayaran" value="Normal" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Menu Operasional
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
          Ruang Lingkup Operasional Cafe & Resto
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Kasir (POS) digunakan untuk transaksi penjualan langsung.</li>
          <li>• Menu Produk mengatur daftar makanan, minuman, dan paket menu.</li>
          <li>• Pesanan mencatat order masuk dari kasir maupun sistem lainnya.</li>
          <li>• Job Costing menghitung biaya produksi dan penggunaan bahan.</li>
          <li>• Manajemen Stok mengontrol persediaan bahan baku.</li>
          <li>• Promo mengatur diskon, bundling, dan program penjualan.</li>
          <li>• Pelanggan menyimpan data customer dan riwayat transaksi.</li>
          <li>• Invoice & Pembayaran mengelola penagihan dan pencatatan pembayaran.</li>
          <li>• Laporan menampilkan performa penjualan dan operasional.</li>
          <li>• Pengaturan berisi konfigurasi sistem unit usaha.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <UtensilsCrossed size={14} />
          Semua modul saling terhubung dalam alur operasional usaha F&B.
        </div>
      </GlassCard>
    </div>
  );
}
