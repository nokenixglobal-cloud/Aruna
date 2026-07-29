//=======================================================================
// ARUNA TITAN – Simpanan Pokok (LIST • SUPER TITAN • TABLE COMPONENT)
// Path: D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\pokok\page.tsx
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
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananPokokRow = {
  id: string;
  nama: string;
  nominal: number;
  tanggal: string;
  status: "Lunas";
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function SimpananPokokPage() {
  const router = useRouter();

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananPokokRow>[] = [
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
      key: "nominal",
      label: "Nominal",
      align: "right",
      width: "160px",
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
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      width: "130px",
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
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
                `/dashboard/bidang-usaha/finance/simpanan/pokok/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/simpanan/pokok/edit/${row.id}`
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

  const data: SimpananPokokRow[] = [
    {
      id: "AGT-0001",
      nama: "Andi Saputra",
      nominal: 500_000,
      tanggal: "12-09-2025",
      status: "Lunas",
    },
    {
      id: "AGT-0032",
      nama: "Maria Lestari",
      nominal: 500_000,
      tanggal: "15-09-2025",
      status: "Lunas",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan Pokok"
        subtitle="Daftar dan pengelolaan simpanan pokok anggota"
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
                  "/dashboard/bidang-usaha/finance/simpanan/pokok/tambah"
                )
              }
            >
              Tambah Simpanan
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <SummaryCard
          icon={Users}
          label="Jumlah Anggota"
          value="1.248"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Nominal Pokok"
          value="Rp 1,2 M"
          accent="emerald"
        />
        <SummaryCard
          icon={PiggyBank}
          label="Status Setoran"
          value="Lengkap"
          accent="cyan"
        />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable<SimpananPokokRow>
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
