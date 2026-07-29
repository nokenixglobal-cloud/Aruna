//============================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\logistik\pengaturan\page.tsx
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
  Settings2,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";

export default function LogistikUnitSettingsPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/logistik`;

  return (
    <div className="px-2 pb-24">
      {/* HEADER */}
      <PageHeader
        title="Pengaturan Unit Logistik"
        subtitle="Kelola identitas unit, layanan logistik, armada, gudang, dan sistem operasional distribusi"
        icon={<Settings2 size={24} />}
        gradient
        className="mt-3"
      />

      {/* GRID MENU */}
      <div className="grid grid-cols-1 gap-6 mt-6 w-full">
        <MenuCard
          title="Identitas Unit"
          desc="Data usaha yang tampil di invoice, laporan pengiriman, dan identitas resmi unit logistik."
          icon={<Store size={22} />}
          iconColor="text-teal-500"
          link={`${ROOT}/pengaturan/identitas-unit`}
        />

        <MenuCard
          title="Konfigurasi Layanan Logistik"
          desc="Pengaturan kategori layanan, jenis pengiriman, tarif, dan struktur layanan distribusi."
          icon={<Tags size={22} />}
          iconColor="text-cyan-500"
          link={`${ROOT}/pengaturan/konfigurasi-layanan`}
        />

        <MenuCard
          title="Satuan Barang"
          desc="Satuan ukur untuk barang kiriman, paket, dan material distribusi."
          icon={<Ruler size={22} />}
          iconColor="text-blue-500"
          link={`${ROOT}/pengaturan/item-units`}
        />

        <MenuCard
          title="Gudang & Penyimpanan"
          desc="Kelola lokasi gudang, penyimpanan barang, dan distribusi stok logistik."
          icon={<Warehouse size={22} />}
          iconColor="text-purple-500"
          link={`${ROOT}/pengaturan/gudang`}
        />

        <MenuCard
          title="Manajemen Stok & Barang"
          desc="Kontrol pergerakan barang, batas minimum, dan monitoring persediaan gudang."
          icon={<Package size={22} />}
          iconColor="text-amber-500"
          link={`${ROOT}/pengaturan/manajemen-stok`}
        />

        <MenuCard
          title="Rekening & Pembayaran"
          desc="Data rekening bank dan metode pembayaran untuk transaksi logistik."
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
