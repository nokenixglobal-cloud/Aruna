//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\sukarela\page.tsx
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
  const [data, setData] = useState<SimpananSukarelaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);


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
                `/dashboard/anggota-shu/simpanan/sukarela/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/anggota-shu/simpanan/sukarela/edit/${row.id}`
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
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/sukarela`,
        { credentials: "include" }
      );

      const json = await res.json();
      const rows = Array.isArray(json) ? json : json.data || [];

      const mapped: SimpananSukarelaRow[] = rows.map((r: any) => ({
        id: r.id, // nomor anggota
        nama: r.nama,
        nominal: Number(r.nominal) || 0,
        tanggal: r.tanggal
          ? new Date(r.tanggal).toLocaleDateString("id-ID")
          : "-",
        metode: r.metode || "Tunai",
      }));

      setData(mapped);
    } catch (err) {
      console.error("Gagal load simpanan sukarela:", err);
    } finally {
      setLoading(false);
    }
  }

  load();
}, []);


useEffect(() => {
  async function loadSummary() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/sukarela/summary`,
      { credentials: "include" }
    );
    const json = await res.json();
    setSummary(json);
  }

  loadSummary();
}, []);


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
  label="Jumlah Anggota"
  value={summary?.jumlah_anggota ?? "-"}
  accent="indigo"
/>

<SummaryCard
  icon={Wallet}
  label="Total Simpanan"
  value={
    summary?.total_sukarela != null
      ? summary.total_sukarela.toLocaleString("id-ID")
      : "-"
  }
  accent="emerald"
/>

<SummaryCard
  icon={Calendar}
  label="Transaksi Bulan Ini"
  value={summary?.transaksi_bulan_ini ?? "-"}
  accent="cyan"
/>

<SummaryCard
  icon={HandCoins}
  label="Rata-rata Setoran"
  value={
    summary?.rata_rata_setoran != null
      ? summary.rata_rata_setoran.toLocaleString("id-ID")
      : "-"
  }
  accent="orange"
/>

      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-0">
        {/* HEADER TABLE */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-slate-700 dark:text-slate-200">
            Daftar Simpanan Sukarela
          </h3>

          <ActionButton
            size="sm"
            icon={<Plus size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/simpanan/sukarela/tambah")
            }
          >
            Tambah Simpanan
          </ActionButton>
        </div>

        {/* TABLE */}
        <CartTable<SimpananSukarelaRow>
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
