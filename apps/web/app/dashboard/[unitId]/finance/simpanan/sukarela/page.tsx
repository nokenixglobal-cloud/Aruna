//=======================================================================
// ARUNA TITAN – Simpanan Sukarela (LIST • SUPER TITAN • TABLE COMPONENT)
// Path: D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\sukarela\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Eye,
  Pencil,
  Trash2,
  HandCoins,
  Users,
  Wallet,
  Calendar,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananSukarelaRow = {
  id: string;
  nama: string;
  nominal: number;
  tanggal: string;
  metode: string;
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function SimpananSukarelaPage() {
  const router = useRouter();

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananSukarelaRow>[] = [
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
      key: "metode",
      label: "Metode",
      align: "center",
      width: "140px",
      render: (row) => (
        <span className="px-2 py-1 rounded-full text-xs bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300">
          {row.metode}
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
                `/dashboard/bidang-usaha/finance/simpanan/sukarela/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/simpanan/sukarela/edit/${row.id}`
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

  const data: SimpananSukarelaRow[] = [
    {
      id: "AGT-0012",
      nama: "Andi Saputra",
      nominal: 250_000,
      tanggal: "18-09-2025",
      metode: "Tunai",
    },
    {
      id: "AGT-0048",
      nama: "Maria Lestari",
      nominal: 1_000_000,
      tanggal: "20-09-2025",
      metode: "Transfer",
    },
  ];

  return (
   <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan Sukarela"
        subtitle="Riwayat dan pengelolaan simpanan sukarela anggota"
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
                  "/dashboard/bidang-usaha/finance/simpanan/sukarela/tambah"
                )
              }
            >
              Tambah Simpanan
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Jumlah Anggota"
          value="860"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Simpanan"
          value="Rp 1,5 M"
          accent="emerald"
        />
        <SummaryCard
          icon={Calendar}
          label="Transaksi Bulan Ini"
          value="248"
          accent="cyan"
        />
        <SummaryCard
          icon={HandCoins}
          label="Rata-rata Setoran"
          value="Rp 350.000"
          accent="orange"
        />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable<SimpananSukarelaRow>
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
