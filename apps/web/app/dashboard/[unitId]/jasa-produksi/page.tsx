//=================================================================================
// D:\aruna\apps\web\app\dashboard\bidang-usaha\[unitId]\jasa-produksi\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import {
  Factory,
  ShoppingCart,
  Package,
  ClipboardList,
  Calculator,
  Boxes,
  Users,
  ReceiptText,
  BarChart3,
  Settings,
  Workflow,
  Clock,
  Headset,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* DASHBOARD MINI — JASA PRODUKSI                                            */
/* ========================================================================= */

export default function JasaProduksiDashboardPage() {
  const params = useParams();
  const unitId = params?.unitId as string;
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/jasa-produksi`;

  const MENU = [
    { label: "Penjualan", href: `${ROOT}/penjualan`, icon: ShoppingCart },
    { label: "Produk", href: `${ROOT}/produk`, icon: Package },
    { label: "Pesanan", href: `${ROOT}/pesanan`, icon: ClipboardList },
    { label: "Proses Produksi", href: `${ROOT}/proses-produksi`, icon: Workflow },
    { label: "Job Costing", href: `${ROOT}/job-costing`, icon: Calculator },
    { label: "Manajemen Stock", href: `${ROOT}/manajemen-stock`, icon: Boxes },
    { label: "Customer Service", href: `${ROOT}/customer-service`, icon: Headset },
    { label: "Timeline Produksi", href: `${ROOT}/timeline`, icon: Clock },
    { label: "Laporan", href: `${ROOT}/laporan`, icon: BarChart3 },
    { label: "Pengaturan", href: `${ROOT}/pengaturan`, icon: Settings },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="Dashboard Jasa Produksi"
        subtitle="Pusat kendali operasional produksi, penjualan, pesanan, dan kontrol proses kerja"
        icon={<Factory size={24} />}
        gradient
        className="mt-3"
      />

      {/* ================= RINGKASAN ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard icon={ShoppingCart} label="Order Masuk" value="Aktif" />
        <SummaryCard icon={Workflow} label="Produksi" value="Berjalan" />
        <SummaryCard icon={Boxes} label="Stock Material" value="Terkontrol" />
      </div>

      {/* ================= QUICK MENU ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Operasional Produksi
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

      {/* ================= DESKRIPSI ================= */}
      <GlassCard className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
          Ruang Lingkup Sistem Jasa Produksi
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• Penjualan mencatat transaksi jasa atau produk hasil produksi.</li>
          <li>• Produk mengelola daftar item atau jasa yang diproduksi.</li>
          <li>• Pesanan berisi order pelanggan yang harus diproses.</li>
          <li>• Proses Produksi mengatur tahapan kerja dari awal hingga selesai.</li>
          <li>• Job Costing menghitung biaya produksi per pekerjaan.</li>
          <li>• Manajemen Stock mengontrol bahan baku dan material.</li>
          <li>• Customer Service mengelola komunikasi dan layanan pelanggan.</li>
          <li>• Timeline membantu memonitor jadwal dan progres produksi.</li>
          <li>• Laporan menyajikan performa produksi dan penjualan.</li>
          <li>• Pengaturan mengatur konfigurasi unit usaha produksi.</li>
        </ul>
      </GlassCard>

      {/* ================= FOOTER INFO ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Factory size={14} />
          Semua modul saling terhubung dalam alur kerja produksi terintegrasi.
        </div>
      </GlassCard>
    </div>
  );
}
