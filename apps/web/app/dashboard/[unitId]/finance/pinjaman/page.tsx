//=======================================================================
// ARUNA TITAN – Pinjaman (OVERVIEW & LIST • SUPER PREMIUM)
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Wallet,
  Users,
  CalendarClock,
  AlertTriangle,
  HandCoins,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type PinjamanRow = {
  id: string;
  nama: string;
  jenis: string;
  pokok: number;
  tenor: string;
  sisa: number;
  status: "Berjalan" | "Lunas" | "Menunggak";
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function PinjamanPage() {
  const router = useRouter();

  const columns: TableColumn<PinjamanRow>[] = [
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
      key: "jenis",
      label: "Jenis Pinjaman",
      align: "center",
      width: "160px",
    },
    {
      key: "pokok",
      label: "Pinjaman Pokok",
      align: "right",
      width: "160px",
      sortable: true,
      render: (row) => `Rp ${row.pokok.toLocaleString("id-ID")}`,
    },
    {
      key: "tenor",
      label: "Tenor",
      align: "center",
      width: "120px",
    },
    {
      key: "sisa",
      label: "Sisa Pinjaman",
      align: "right",
      width: "160px",
      render: (row) => `Rp ${row.sisa.toLocaleString("id-ID")}`,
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
                : row.status === "Menunggak"
                ? "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                : "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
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
                `/dashboard/bidang-usaha/finance/pinjaman/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>
          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/pinjaman/edit/${row.id}`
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

  const data: PinjamanRow[] = [
    {
      id: "AGT-0012",
      nama: "Andi Saputra",
      jenis: "Modal Usaha",
      pokok: 10_000_000,
      tenor: "12 Bulan",
      sisa: 4_500_000,
      status: "Berjalan",
    },
    {
      id: "AGT-0045",
      nama: "Maria Lestari",
      jenis: "Konsumtif",
      pokok: 5_000_000,
      tenor: "6 Bulan",
      sisa: 0,
      status: "Lunas",
    },
    {
      id: "AGT-0078",
      nama: "Budi Santoso",
      jenis: "Modal Usaha",
      pokok: 8_000_000,
      tenor: "10 Bulan",
      sisa: 2_000_000,
      status: "Menunggak",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pinjaman"
        subtitle="Pengelolaan pinjaman anggota dan monitoring angsuran"
        gradient
        className="mt-3"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              size="sm"
              icon={<ArrowLeft size={14} />}
              onClick={() =>
                router.push("/dashboard/bidang-usaha/finance")
              }
            >
              Kembali
            </ActionButton>

            <ActionButton
              size="sm"
              icon={<Plus size={14} />}
              onClick={() =>
                router.push(
                  "/dashboard/bidang-usaha/finance/pinjaman/tambah"
                )
              }
            >
              Ajukan Pinjaman
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard
          icon={Users}
          label="Peminjam Aktif"
          value="312"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Pinjaman"
          value="Rp 6,8 M"
          accent="emerald"
        />
        <SummaryCard
          icon={CalendarClock}
          label="Berjalan"
          value="248 Pinjaman"
          accent="cyan"
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Menunggak"
          value="64 Anggota"
          accent="red"
        />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable<PinjamanRow>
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
