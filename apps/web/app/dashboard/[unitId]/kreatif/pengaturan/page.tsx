//============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\kreatif\pengaturan\page.tsx
//============================================================================

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import React from "react";
import {
  Store,
  Tags,
  Ruler,
  Warehouse,
  Package,
  CreditCard,
  Palette,
  Settings2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

export default function KreatifUnitSettingsPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/kreatif`;

  return (
    <div className="px-2 pb-24">
      {/* HEADER */}
      <PageHeader
        title="Pengaturan Unit Kreatif"
        subtitle="Kelola identitas unit, layanan kreatif, material produksi, dan sistem operasional"
        icon={<Settings2 size={24} />}
        gradient
        className="mt-3"
      />

      {/* GRID MENU */}
      <div className="grid grid-cols-1 gap-6 mt-6 w-full">
        <MenuCard
          title="Identitas Unit"
          desc="Data usaha yang tampil di invoice, laporan proyek, dan identitas resmi unit kreatif."
          icon={<Store size={22} />}
          iconColor="text-teal-500"
          link={`${ROOT}/pengaturan/identitas-unit`}
        />

        <MenuCard
          title="Konfigurasi Layanan Kreatif"
          desc="Pengaturan kategori jasa, paket layanan, komponen biaya, dan struktur layanan kreatif."
          icon={<Tags size={22} />}
          iconColor="text-cyan-500"
          link={`${ROOT}/pengaturan/konfigurasi-layanan`}
        />

        <MenuCard
          title="Satuan Material Produksi"
          desc="Satuan ukur untuk bahan cetak, media, dan perlengkapan produksi kreatif."
          icon={<Ruler size={22} />}
          iconColor="text-blue-500"
          link={`${ROOT}/pengaturan/material-units`}
        />

        <MenuCard
          title="Gudang & Penyimpanan"
          desc="Kelola penyimpanan material produksi, media, dan distribusi stok."
          icon={<Warehouse size={22} />}
          iconColor="text-purple-500"
          link={`${ROOT}/pengaturan/gudang`}
        />

        <MenuCard
          title="Manajemen Stok Material"
          desc="Kontrol pergerakan material, batas minimum stok, dan monitoring persediaan produksi."
          icon={<Package size={22} />}
          iconColor="text-amber-500"
          link={`${ROOT}/pengaturan/manajemen-stok`}
        />

        <MenuCard
          title="Rekening & Pembayaran"
          desc="Data rekening bank dan metode pembayaran untuk transaksi jasa kreatif."
          icon={<CreditCard size={22} />}
          iconColor="text-emerald-500"
          link={`${ROOT}/pengaturan/akun-bank`}
        />
      </div>
    </div>
  );
}

/* =========================================================
   MENU CARD — STYLE SAMA DENGAN HALAMAN SISTEM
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
