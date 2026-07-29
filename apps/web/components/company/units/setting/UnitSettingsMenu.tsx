//========================================================================
// D:\aruna\apps\web\components\company\units\setting\UnitSettingsMenu.tsx
//========================================================================

"use client";

import Link from "next/link";
import React from "react";
import {
  Store,
  Tags,
  Ruler,
  Warehouse,
  Package,
  CreditCard,
  Settings2,
  Percent,
  Users, // ✅ TAMBAHAN
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

interface UnitSettingsMenuProps {
  unitId: string;
  basePath: string; // contoh: "jasa-produksi"
}

export default function UnitSettingsMenu({ unitId, basePath }: UnitSettingsMenuProps) {
  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/${basePath}`;

  return (
    <div className="px-2 pb-24">
      {/* HEADER */}
      <PageHeader
        title="Pengaturan Unit Usaha"
        subtitle="Kelola identitas unit, layanan, material, stok, dan sistem operasional"
        icon={<Settings2 size={24} />}
        className="mt-8"
      />

      {/* GRID MENU */}
      <div className="grid grid-cols-3 gap-6 mt-6 w-full">
        <MenuCard
          title="Identitas Unit"
          desc="Data usaha untuk invoice, laporan, dan dokumen resmi."
          icon={<Store size={22} />}
          iconColor="text-teal-500"
          link={`${ROOT}/pengaturan/identitas-unit`}
        />

        <MenuCard
          title="Konfigurasi Produk"
          desc="Kategori jasa, struktur layanan, dan komponen biaya."
          icon={<Tags size={22} />}
          iconColor="text-cyan-500"
          link={`${ROOT}/pengaturan/konfigurasi-produk`}
        />

        <MenuCard
          title="Satuan Unit Produk"
          desc="Satuan ukur untuk material atau komponen produksi."
          icon={<Ruler size={22} />}
          iconColor="text-blue-500"
          link={`${ROOT}/pengaturan/product-units`}
        />

        <MenuCard
          title="Gudang & Penyimpanan"
          desc="Kelola lokasi penyimpanan dan distribusi stok."
          icon={<Warehouse size={22} />}
          iconColor="text-purple-500"
          link={`${ROOT}/pengaturan/gudang`}
        />

        <MenuCard
          title="Manajemen Stok"
          desc="Kontrol pergerakan dan monitoring persediaan."
          icon={<Package size={22} />}
          iconColor="text-amber-500"
          link={`${ROOT}/pengaturan/manajemen-stok`}
        />

        <MenuCard
          title="Merek Produk"
          desc="Kelola brand / merek produk marketplace."
          icon={<Package size={22} />}
          iconColor="text-amber-500"
          link={`${ROOT}/pengaturan/brands-product`}
        />

        <MenuCard
          title="Rekening & Pembayaran"
          desc="Data rekening dan metode pembayaran unit usaha."
          icon={<CreditCard size={22} />}
          iconColor="text-emerald-500"
          link={`${ROOT}/pengaturan/akun-bank`}
        />
        <MenuCard
          title="Customer types"
          desc="Kelola tipe dan tag pelanggan."
          icon={<Users size={22} />}
          iconColor="text-blue-500"
          link={`${ROOT}/pengaturan/customer-types`}
        />
        <MenuCard
          title="Pengaturan POS"
          desc="Atur pajak, service charge, dan diskon transaksi."
          icon={<Percent size={22} />}
          iconColor="text-teal-600"
          link={`${ROOT}/pengaturan/pos-pricing`}
        />
      </div>
    </div>
  );
}

/* =========================================================
   MENU CARD
   ========================================================= */
function MenuCard({
  title,
  desc,
  icon,
  iconColor,
  titleColor = "text-gray-800 dark:text-gray-100",
  link,
}: {
  title: string;
  desc: string;
  icon: React.ReactNode;
  iconColor: string;
  titleColor?: string;
  link: string;
}) {
  return (
    <Link href={link}>
      <div
        className="
          p-6 rounded-2xl shadow-xl
          backdrop-blur-lg bg-white/70 dark:bg-white/5
          border border-gray-200/50 dark:border-white/10
          hover:bg-white/90 dark:hover:bg-white/10
          transition block
        "
      >
        <div className="flex items-center gap-3 mb-3">
          <span className={iconColor}>{icon}</span>
          <h2 className={`text-lg font-semibold ${titleColor}`}>
            {title}
          </h2>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          {desc}
        </p>
      </div>
    </Link>
  );
}