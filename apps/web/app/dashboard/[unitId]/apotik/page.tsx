//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\apotik\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Pill,
  ClipboardList,
  Factory,
  Boxes,
  Users,
  Truck,
  ShieldCheck,
  Send,
  ReceiptText,
  BarChart3,
  Settings,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU DASHBOARD APOTIK / PRODUKSI OBAT                                     */
/* ========================================================================= */

export default function ApotikDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/apotik`;

  const MENU = [
    { label: "Produk", href: `${ROOT}/produk`, icon: Pill },
    { label: "Pesanan", href: `${ROOT}/pesanan`, icon: ClipboardList },
    { label: "Proses Produksi", href: `${ROOT}/produksi`, icon: Factory },
    { label: "Bahan & Stok", href: `${ROOT}/stok`, icon: Boxes },
    { label: "Tenaga Kerja", href: `${ROOT}/tenaga-kerja`, icon: Users },
    { label: "Vendor", href: `${ROOT}/vendor`, icon: Truck },
    { label: "Quality Control", href: `${ROOT}/qc`, icon: ShieldCheck },
    { label: "Pengiriman", href: `${ROOT}/pengiriman`, icon: Send },
    { label: "Invoice & Pembayaran", href: `${ROOT}/pembayaran`, icon: ReceiptText },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Apotik / Produksi"
        subtitle="Pusat kendali produksi, stok bahan, kualitas, distribusi, dan keuangan usaha apotik"
        icon={<Pill size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={Factory} label="Produksi" value="Berjalan" />
        <SummaryCard icon={Boxes} label="Stok Bahan" value="Terkontrol" />
        <SummaryCard icon={ReceiptText} label="Pembayaran" value="Tercatat" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Apotik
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
          Ruang Lingkup Operasional Apotik / Produksi Obat
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Produk mengelola daftar produk obat atau hasil produksi.</li>
          <li>• Pesanan mencatat order dari pelanggan atau distributor.</li>
          <li>• Proses Produksi mengatur tahapan pembuatan produk.</li>
          <li>• Bahan & Stok mengontrol persediaan bahan baku.</li>
          <li>• Tenaga Kerja mengelola tim produksi.</li>
          <li>• Vendor menyimpan data pemasok bahan.</li>
          <li>• Quality Control memastikan standar mutu produk.</li>
          <li>• Pengiriman mencatat distribusi produk ke tujuan.</li>
          <li>• Invoice & Pembayaran mengelola penagihan dan transaksi.</li>
          <li>• Laporan menampilkan performa produksi dan keuangan.</li>
          <li>• Pengaturan berisi konfigurasi sistem unit apotik.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Pill size={14} />
          Semua modul terintegrasi dalam alur operasional produksi dan distribusi obat.
        </div>
      </GlassCard>
    </div>
  );
}
