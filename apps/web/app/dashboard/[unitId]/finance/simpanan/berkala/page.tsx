//=======================================================================
// ARUNA TITAN – Simpanan Berkala (LIST • SUPER TITAN • TABLE COMPONENT)
// Path: D:\aruna\apps\web\app\dashboard\bidang-usaha\finance\simpanan\berkala\page.tsx
//=======================================================================

"use client";

import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Eye,
  Pencil,
  Trash2,
  CalendarClock,
  Users,
  Wallet,
  Timer,
  CheckCircle,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananBerkalaRow = {
  id: string;
  nama: string;
  tenor: string;
  setoran: number;
  mulai: string;
  jatuhTempo: string;
  status: "Aktif" | "Selesai";
};

/* =====================================================
 * PAGE
 * ===================================================== */

export default function SimpananBerkalaPage() {
  const router = useRouter();

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananBerkalaRow>[] = [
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
      key: "tenor",
      label: "Tenor",
      align: "center",
      width: "120px",
    },
    {
      key: "setoran",
      label: "Setoran / Bulan",
      align: "right",
      width: "170px",
      sortable: true,
      render: (row) => (
        <span className="font-medium">
          Rp {row.setoran.toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "mulai",
      label: "Mulai",
      align: "center",
      width: "140px",
    },
    {
      key: "jatuhTempo",
      label: "Jatuh Tempo",
      align: "center",
      width: "150px",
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
              row.status === "Aktif"
                ? "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300"
                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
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
                `/dashboard/bidang-usaha/finance/simpanan/berkala/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/bidang-usaha/finance/simpanan/berkala/edit/${row.id}`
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

  const data: SimpananBerkalaRow[] = [
    {
      id: "AGT-0021",
      nama: "Andi Saputra",
      tenor: "12 Bulan",
      setoran: 500_000,
      mulai: "01-01-2025",
      jatuhTempo: "01-01-2026",
      status: "Aktif",
    },
    {
      id: "AGT-0068",
      nama: "Maria Lestari",
      tenor: "24 Bulan",
      setoran: 1_000_000,
      mulai: "01-01-2024",
      jatuhTempo: "01-01-2026",
      status: "Selesai",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan Berkala"
        subtitle="Pengelolaan simpanan berjangka & tenor anggota"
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
                  "/dashboard/bidang-usaha/finance/simpanan/berkala/tambah"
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
          label="Jumlah Peserta"
          value="420"
          accent="indigo"
        />
        <SummaryCard
          icon={Wallet}
          label="Total Dana"
          value="Rp 3,2 M"
          accent="emerald"
        />
        <SummaryCard
          icon={Timer}
          label="Tenor Aktif"
          value="6 – 24 Bulan"
          accent="cyan"
        />
        <SummaryCard
          icon={CheckCircle}
          label="Selesai"
          value="128 Kontrak"
          accent="green"
        />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable<SimpananBerkalaRow>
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
