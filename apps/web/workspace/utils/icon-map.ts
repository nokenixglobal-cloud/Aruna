//=====================================
// apps\web\workspace\utils\icon-map.ts
//=====================================

import type { LucideIcon } from "lucide-react";

import {
  Activity,
  BarChart3,
  BookOpen,
  Boxes,
  Building2,
  Calculator,
  Camera,
  ChartNoAxesCombined,
  CheckSquare,
  ClipboardList,
  Clock,
  Cog,
  CreditCard,
  Factory,
  FileCheck,
  FileText,
  GraduationCap,
  Hammer,
  HeartPulse,
  Hotel,
  Landmark,
  LayoutDashboard,
  Package,
  Palette,
  Pill,
  ReceiptText,
  Settings,
  ShoppingCart,
  Store,
  Stethoscope,
  Truck,
  UserRound,
  Users,
  Wallet,
  Workflow,
  Wrench,
} from "lucide-react";

/* =====================================================
   ICON MAP
===================================================== */

export const ICON_MAP: Record<string, LucideIcon> = {
  /* ================= DASHBOARD ================= */

  dashboard: LayoutDashboard,
  "dashboard-overview": LayoutDashboard,

  /* ================= SALES ================= */

  penjualan: ShoppingCart,
  sales: ShoppingCart,

  pesanan: ClipboardList,
  order: ClipboardList,
  orders: ClipboardList,

  transaksi: ReceiptText,
  transaction: ReceiptText,
  transactions: ReceiptText,

  pembayaran: CreditCard,
  payment: CreditCard,
  payments: CreditCard,

  products: Package,
  product: Package,
  produk: Package,

  inventory: Boxes,
  stock: Boxes,
  stok: Boxes,

  /* ================= PRODUCTION ================= */

  produksi: Factory,
  production: Factory,

  "jasa-produksi": Factory,
  "proses-produksi": Workflow,
  "job-costing": Calculator,

  timeline: Clock,

  /* ================= PEOPLE ================= */

  customer: Users,
  customers: Users,
  pelanggan: Users,

  "customer-service": UserRound,

  supplier: Truck,
  suppliers: Truck,

  karyawan: Users,
  employee: UserRound,
  employees: Users,

  /* ================= COMPANY ================= */

  organisasi: Building2,
  organization: Building2,

  perusahaan: Building2,
  company: Building2,

  hospitality: Hotel,
  hotel: Hotel,

  "perdagangan-retail": Store,
  retail: Store,

  "cafe-resto": Store,
  cafe: Store,
  restoran: Store,

  /* ================= HEALTH ================= */

  kesehatan: HeartPulse,
  health: HeartPulse,

  apotik: Pill,
  apotek: Pill,
  pharmacy: Pill,

  resep: Stethoscope,
  prescription: Stethoscope,

  /* ================= PROJECT ================= */

  konstruksi: Hammer,
  construction: Hammer,

  logistik: Truck,
  logistics: Truck,

  proyek: Wrench,
  project: Wrench,
  projects: Wrench,

  /* ================= FINANCE ================= */

  finance: Landmark,
  financial: Landmark,

  keuangan: Wallet,
  accounting: Calculator,

  kas: Wallet,
  cash: Wallet,

  bank: Landmark,

  /* ================= CREATIVE ================= */

  kreatif: Palette,
  creative: Palette,

  media: Camera,

  /* ================= EDUCATION ================= */

  pendidikan: GraduationCap,
  education: GraduationCap,

  pelatihan: BookOpen,
  training: BookOpen,

  /* ================= REPORT ================= */

  laporan: BarChart3,
  report: FileText,
  reports: FileText,

  analitik: ChartNoAxesCombined,
  analytics: ChartNoAxesCombined,

  /* ================= TASK ================= */

  tugas: CheckSquare,
  task: CheckSquare,
  tasks: CheckSquare,

  aktivitas: Activity,
  activity: Activity,

  /* ================= SETTINGS ================= */

  pengaturan: Settings,
  settings: Settings,

  setting: Cog,
  konfigurasi: Cog,
  configuration: Cog,
};

