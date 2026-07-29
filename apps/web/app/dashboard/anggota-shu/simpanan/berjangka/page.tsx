//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\berjangka\page.tsx
//=======================================================================

"use client";

import { useEffect, useState } from "react";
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

type SimpananBerjangkaRow = {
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
  const [data, setData] = useState<SimpananBerjangkaRow[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* =========================
   * TABLE CONFIG
   * ========================= */

  const columns: TableColumn<SimpananBerjangkaRow>[] = [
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
      key: "__actions__",
      label: "Aksi",
      align: "center",
      width: "140px",
      render: (row) => (
        <div className="flex justify-center gap-2">
          <button
            className="text-blue-600 hover:text-blue-800"
            onClick={() =>
              router.push(
                `/dashboard/anggota-shu/simpanan/berjangka/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/anggota-shu/simpanan/berjangka/edit/${row.id}`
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

useEffect(() => {
  async function load() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/berjangka`,
      { credentials: "include" }
    );
    const json = await res.json();
    setData(json);
    setLoading(false);
  }

  async function loadSummary() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/berjangka/summary`,
      { credentials: "include" }
    );
    setSummary(await res.json());
  }

  load();
  loadSummary();
}, []);


  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan Berjangka"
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
                router.push("/dashboard/anggota-shu/simpanan")
              }
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
<SummaryCard
  icon={Users}
  label="Jumlah Peserta"
  value={summary?.jumlah_peserta ?? "-"}
  accent="indigo"
/>

<SummaryCard
  icon={Wallet}
  label="Total Dana"
  value={
    summary?.total_dana != null
      ? summary.total_dana.toLocaleString("id-ID")
      : "-"
  }
  accent="emerald"
/>

<SummaryCard
  icon={Timer}
  label="Tenor Aktif"
  value={summary?.tenor_aktif ?? "-"}
  accent="cyan"
/>

<SummaryCard
  icon={CheckCircle}
  label="Selesai"
  value={
    summary?.selesai != null ? `${summary.selesai} Kontrak` : "-"
  }
  accent="emerald"
/>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-0">
        {/* HEADER TABEL */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-slate-700 dark:text-slate-200">
            Daftar Simpanan Berjangka
          </h3>

          <ActionButton
            size="sm"
            icon={<Plus size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/simpanan/berjangka/tambah")
            }
          >
            Tambah Simpanan
          </ActionButton>
        </div>

        {/* TABEL */}
        <CartTable<SimpananBerjangkaRow>
          columns={columns}
          data={data}
          loading={loading}
          showIndex
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>
    </div>
  );
}
