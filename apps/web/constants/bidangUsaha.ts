// ==========================================
// D:\aruna\apps\web\constants\bidangUsaha.ts
// ==========================================

import {
  ShoppingCart,
  BatteryCharging,
  Banknote,
  Construction,
  Truck,
  Sprout,
  Palmtree,
  Factory,
  Stethoscope,
  GraduationCap,
  Palette,
  Landmark,
} from "lucide-react";

export type BidangUsaha = {
  id: number;
  kode: string;            // slug / folder / route key
  name: string;            // label UI
  icon: string;            // icon gambar (untuk card / setup-awal)
  sidebarIcon: any;        // icon component (untuk Sidebar)
};

export const BIDANG_USAHA_MASTER: BidangUsaha[] = [
  {
    id: 1,
    kode: "perdagangan-retail",
    name: "Perdagangan & Retail",
    icon: "/bidang-usaha/retail.png",
    sidebarIcon: ShoppingCart,
  },
  {
    id: 2,
    kode: "jasa-produksi",
    name: "Jasa Produksi",
    icon: "/bidang-usaha/jasa-produksi.png",
    sidebarIcon: BatteryCharging,
  },
  {
    id: 3,
    kode: "finance",
    name: "Finance",
    icon: "/bidang-usaha/finance.png",
    sidebarIcon: Banknote,
  },
  {
    id: 4,
    kode: "konstruksi",
    name: "Konstruksi & Properti",
    icon: "/bidang-usaha/konstruksi.png",
    sidebarIcon: Construction,
  },
  {
    id: 5,
    kode: "logistik",
    name: "Logistik & Transportasi",
    icon: "/bidang-usaha/logistik.png",
    sidebarIcon: Truck,
  },
  {
    id: 6,
    kode: "cafe-resto",
    name: "Cafe & Resto",
    icon: "/bidang-usaha/cafe.png",
    sidebarIcon: Sprout,
  },
  {
    id: 7,
    kode: "hospitality",
    name: "Pariwisata & Hospitality",
    icon: "/bidang-usaha/hospitality.png",
    sidebarIcon: Palmtree,
  },
  {
    id: 8,
    kode: "apotik",
    name: "apotik",
    icon: "/bidang-usaha/apotik.png",
    sidebarIcon: Factory,
  },
  {
    id: 9,
    kode: "kesehatan",
    name: "Kesehatan",
    icon: "/bidang-usaha/kesehatan.png",
    sidebarIcon: Stethoscope,
  },
  {
    id: 10,
    kode: "rental-service",
    name: "rental & Service",
    icon: "/bidang-usaha/rental.png",
    sidebarIcon: GraduationCap,
  },
  {
    id: 11,
    kode: "kreatif",
    name: "Media & Kreatif",
    icon: "/bidang-usaha/kreatif.png",
    sidebarIcon: Palette,
  },
  {
    id: 12,
    kode: "organisasi",
    name: "Organisasi",
    icon: "/bidang-usaha/organisasi.png",
    sidebarIcon: Landmark,
  },
];
