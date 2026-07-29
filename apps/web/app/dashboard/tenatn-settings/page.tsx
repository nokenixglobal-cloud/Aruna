//===================================================
// D:\aruna\apps\web\app\dashboard\settings\page.tsx
//===================================================

"use client";

import {
  Settings,
  Store,
  Tags,
  Ruler,
  Warehouse,
  Package,
  CreditCard,
  ShieldCheck,
  Info,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import GlassCard from "@/components/ui/cards/GlassCard";

/* ========================================================================= */
/* MENU SETTINGS TOKO / UNIT USAHA                                           */
/* ========================================================================= */

const SETTINGS_MENU = [
  {
    label: "Identitas Toko",
    desc: "Profil, alamat, kontak & informasi usaha.",
    href: "/dashboard/settings/identitas-tenant",
    icon: Store,
  },
  {
    label: "Konfigurasi Produk",
    desc: "Kategori & jenis produk yang digunakan.",
    href: "/dashboard/settings/konfigurasi-produk",
    icon: Tags,
  },
  {
    label: "Satuan Produk",
    desc: "Satuan unit pengukuran produk.",
    href: "/dashboard/settings/product-units",
    icon: Ruler,
  },
  {
    label: "Gudang",
    desc: "Manajemen lokasi penyimpanan & stok.",
    href: "/dashboard/settings/gudang",
    icon: Warehouse,
  },
  {
    label: "Manajemen Stok",
    desc: "Aturan stok, minimum & pergerakan barang.",
    href: "/dashboard/settings/stok",
    icon: Package,
  },
  {
    label: "Pembayaran & Rekening",
    desc: "Rekening bank & metode pembayaran.",
    href: "/dashboard/settings/akun-bank",
    icon: CreditCard,
  },
];

/* ========================================================================= */
/* COMPONENT                                                                 */
/* ========================================================================= */

export default function SettingsTenantHomePage() {
  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pengaturan Toko / Unit Usaha"
        subtitle="Kontrol identitas usaha, produk, stok, dan sistem operasional toko"
        icon={<Settings size={16} />}
        gradient
        className="mt-5"
      />

      {/* ================= RINGKASAN STATUS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard icon={Store} label="Profil Toko" value="Lengkap" />
        <SummaryCard icon={Tags} label="Konfigurasi Produk" value="Aktif" />
        <SummaryCard icon={Warehouse} label="Gudang" value="Terkelola" />
        <SummaryCard icon={ShieldCheck} label="Sistem Operasional" value="Stabil" />
      </div>

      {/* ================= AKSI CEPAT ================= */}
      <GlassCard className="p-5">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Akses Cepat Pengaturan
        </h2>

        <div className="flex flex-wrap gap-3">
          {SETTINGS_MENU.map((m, i) => (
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

      {/* ================= PENJELASAN RUANG LINGKUP ================= */}
      <GlassCard className="p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Info size={16} />
          Ruang Lingkup Pengaturan Toko
        </h3>

        <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 leading-relaxed">
          <li>• <b>Identitas Toko</b> menentukan informasi utama usaha yang tampil di sistem & dokumen.</li>
          <li>• <b>Konfigurasi Produk</b> mengatur struktur kategori dan jenis produk yang dijual.</li>
          <li>• <b>Satuan Produk</b> menjadi dasar perhitungan kuantitas dan harga.</li>
          <li>• <b>Gudang</b> mengelola lokasi penyimpanan barang dan distribusi stok.</li>
          <li>• <b>Manajemen Stok</b> mengontrol pergerakan dan batas minimum barang.</li>
          <li>• <b>Pembayaran</b> menyimpan data rekening dan metode transaksi usaha.</li>
        </ul>
      </GlassCard>

      {/* ================= INFO GLOBAL ================= */}
      <GlassCard className="p-5">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Settings size={14} />
          Pengaturan ini memengaruhi seluruh transaksi, produk, dan operasional toko secara real-time.
        </div>
      </GlassCard>

    </div>
  );
}
