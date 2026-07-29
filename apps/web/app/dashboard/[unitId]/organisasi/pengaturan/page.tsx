//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\pengaturan\page.tsx
//=================================================================================

"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Settings2,
  Building2,
  PawPrint,
  Dna,
  Warehouse,
  Wheat,
  ShieldPlus,
  Truck,
  Users,
  Landmark,
  Boxes,
  SlidersHorizontal,
  ArrowDownToLine,
  Hash,
  PackageX,
  PackageOpen,
  Package,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";

export default function PengaturanPeternakanPage() {
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const ROOT = `/dashboard/${unitId}/organisasi/pengaturan`;

  const menus = [
    {
      title: "Identitas Unit",
      desc: "Data usaha untuk invoice, laporan, dan legalitas unit.",
      icon: Building2,
      color: "text-teal-500",
      href: `${ROOT}/identitas-unit`,
    },
    {
      title: "Konfigurasi Produk",
      desc: "Kelola kategori ternak dan hewan peliharaan.",
      icon: PawPrint,
      color: "text-emerald-500",
      href: `${ROOT}/konfigurasi-produk`,
    },
    {
      title: "Satuan Unit Produk",
      desc: "Satuan ukur untuk ternak dan hewan peliharaan.",
      icon: Hash,
      color: "text-emerald-500",
      href: `${ROOT}/satuan-produk`,
    },
    {
      title: "Kandang",
      desc: "Atur kandang, zona, kapasitas, dan lokasi.",
      icon: Warehouse,
      color: "text-blue-500",
      href: `${ROOT}/kandang`,
    },
    {
      title: "Akun Bank",
      desc: "Rekening penerimaan, pembayaran, dan pencairan.",
      icon: Landmark,
      color: "text-emerald-600",
      href: `${ROOT}/akun-bank`,
    },
    {
      title: "Sumber Populasi",
      desc: "Kelola master sumber ternak masuk tiap unit usaha.",
      icon: ArrowDownToLine,
      color: "text-emerald-500",
      href: `${ROOT}/sumber-populasi`,
    },    

    {
      title: "Master Produk",
      desc: "Kelola master ternak, pakan, obat, vaksin, alat, dan item operasional unit usaha.",
      icon: Package,
      color: "text-cyan-500",
      href: `${ROOT}/master-produk`,
    },    
    {
      title: "Manajemen Stok",
      desc: "Kontrol stok pakan, obat, dan perlengkapan.",
      icon: Boxes,
      color: "text-orange-500",
      href: `${ROOT}/manajemen-stok`,
    },
    {
      title: "Standart Produksi",
      desc: "Atur parameter telur, susu, panen, dan bobot.",
      icon: SlidersHorizontal,
      color: "text-sky-500",
      href: `${ROOT}/standart-produksi`,
    },
    {
      title: "Customer Types",
      desc: "Kelola tipe pelanggan, reseller, investor, dan mitra usaha.",
      icon: Users,
      color: "text-indigo-500",
      href: `${ROOT}/customer-types`,
    },    
    {
      title: "Alasan Produk Afkir",
      desc: "Kelola master alasan pengeluaran produk afkir, rusak, cacat, dan tidak layak jual.",
      icon: PackageX,
      color: "text-rose-500",
      href: `${ROOT}/alasan-produk-afkir`,
    },  
    {
      title: "Metode Keluar Produk",
      desc: "Kelola metode keluarnya produk seperti dijual, dibuang, dibakar, hibah, dan lainnya.",
      icon: PackageOpen,
      color: "text-amber-500",
      href: `${ROOT}/metode-produk-keluar`,
    },    
  ];

  return (
    <div className="px-2 pb-24">
      <PageHeader
        title="Pengaturan Peternakan"
        subtitle="Kelola master data, operasional, keuangan, dan konfigurasi usaha"
        icon={<Settings2 size={24} />}
        className="mt-3"
        gradient
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">
        {menus.map((item, i) => {
          const Icon = item.icon;

          return (
            <Link key={i} href={item.href}>
              <GlassCard className="p-6 h-full hover:scale-[1.02] transition-all duration-200 cursor-pointer">
                <div className="flex items-center gap-3 mb-3">
                  <Icon size={22} className={item.color} />
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                    {item.title}
                  </h2>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </GlassCard>
            </Link>
          );
        })}
      </div>
    </div>
  );
}