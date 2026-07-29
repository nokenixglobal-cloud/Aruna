//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\pokok\page.tsx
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
  const [data, setData] = useState<SimpananPokokRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);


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
      width: "220px",
      sortable: true,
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
      render: (row) =>
        row.tanggal
          ? new Date(row.tanggal).toLocaleDateString("id-ID")
          : "-",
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
                `/dashboard/anggota-shu/simpanan/pokok/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/anggota-shu/simpanan/pokok/edit/${row.id}`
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
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/pokok`,
          { credentials: "include" }
        );

        const json = await res.json();
        const rows = Array.isArray(json) ? json : json.data || [];

        const mapped: SimpananPokokRow[] = rows.map((r: any) => ({
          id: r.id,              // nomor anggota
          nama: r.nama,
          nominal: Number(r.nominal) || 0,
          tanggal: r.tanggal ?? "-",
          status: "Lunas",       // simpanan pokok SELALU lunas (sekali bayar)
        }));

        setData(mapped);
      } catch (err) {
        console.error("Gagal load simpanan pokok:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  
  useEffect(() => {
    async function loadSummary() {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/pokok/summary`,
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
                router.push("/dashboard/anggota-shu/simpanan")
              }
            >
              Kembali
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
<div className="grid grid-cols-2 md:grid-cols-3 gap-4">
  <SummaryCard
    icon={Users}
    label="Jumlah Anggota"
    value={summary?.jumlah_anggota ?? "-"}
    accent="indigo"
  />
  <SummaryCard
    icon={Wallet}
    label="Nominal Pokok"
    value={
      summary?.total_pokok != null
        ? summary.total_pokok.toLocaleString("id-ID")
        : "-"
    }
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
        {/* HEADER TABLE */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-gray-700 dark:text-gray-200">
            Data Simpanan Pokok
          </h3>

          <ActionButton
            size="sm"
            icon={<Plus size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/simpanan/pokok/tambah")
            }
          >
            Tambah Simpanan
          </ActionButton>
        </div>

        {/* TABLE */}
        <CartTable<SimpananPokokRow>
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
