//=======================================================================
// ARUNA TITAN – Simpanan Wajib (LIST • SUPER TITAN • TABLE COMPONENT)
// Path: D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\wajib\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Eye,
  Pencil,
  Trash2,
  PiggyBank,
  Users,
  Wallet,
  CalendarClock,
  AlertTriangle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananWajibRow = {
  id: string;
  nama: string;
  bulan: string;
  nominal: number;
  tanggal: string | null;
  status: "Lunas" | "Menunggak";
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function SimpananWajibPage() {
  const router = useRouter();

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananWajibRow>[] = [
    {
      key: "id",
      label: "ID Anggota",
      width: "140px",
      sortable: true,
    },
    {
      key: "nama",
      label: "Nama Anggota",
      sortable: true,
    },
    {
      key: "bulan",
      label: "Bulan",
      align: "center",
      width: "160px",
    },
    {
      key: "nominal",
      label: "Nominal",
      align: "right",
      width: "140px",
      sortable: true,
      render: (row) => (
        <span className="font-medium">
          Rp {row.nominal.toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "tanggal",
      label: "Tanggal Setor",
      align: "center",
      width: "150px",
      render: (row) => row.tanggal ?? "-",
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      width: "130px",
      render: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium
            ${
              row.status === "Lunas"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
            }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: "aksi",
      label: "Aksi",
      align: "center",
      width: "140px",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <button
            className="text-blue-600 hover:text-blue-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/simpanan/wajib/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/simpanan/wajib/edit/${row.id}`
              )
            }
          >
            <Pencil size={16} />
          </button>

          <button className="text-red-600 hover:text-red-800">
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const data: SimpananWajibRow[] = [
    {
      id: "AGT-0001",
      nama: "Andi Saputra",
      bulan: "September 2025",
      nominal: 50_000,
      tanggal: "05-09-2025",
      status: "Lunas",
    },
    {
      id: "AGT-0045",
      nama: "Maria Lestari",
      bulan: "September 2025",
      nominal: 50_000,
      tanggal: null,
      status: "Menunggak",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan Wajib"
        subtitle="Pengelolaan simpanan wajib bulanan anggota"
        gradient
        className="mt-3"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance/simpanan")
              }
            >
              Kembali
            </ActionButton>

            <ActionButton
              size="sm"
              icon={<Plus size={14} />}
              onClick={() =>
                router.push(
                  "/dashboard/bidang-usaha/finance/simpanan/wajib/tambah"
                )
              }
            >
              Tambah Setoran
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Anggota Aktif"
          value="1.120"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Setoran"
          value="Rp 2,4 M"
          accent="emerald"
        />
        <SummaryCard
          icon={CalendarClock}
          label="Bulan Berjalan"
          value="September 2025"
          accent="cyan"
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Menunggak"
          value="128 Anggota"
          accent="red"
        />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable<SimpananWajibRow>
          columns={columns}
          data={data}
          showIndex
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>
    </div>
  );
}
