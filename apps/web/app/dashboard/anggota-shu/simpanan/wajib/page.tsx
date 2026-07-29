//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\wajib\page.tsx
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
  const [data, setData] = useState<SimpananWajibRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);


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
      width: "220px",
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
                `/dashboard/anggota-shu/simpanan/wajib/detail/${row.id}`
              )
            }
          >
            <Eye size={16} />
          </button>

          <button
            className="text-amber-600 hover:text-amber-800"
            onClick={() =>
              router.push(
                `/dashboard/anggota-shu/simpanan/wajib/edit/${row.id}`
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
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/wajib`,
        { credentials: "include" }
      );

      const json = await res.json();
      const rows = Array.isArray(json) ? json : json.data || [];

      const mapped: SimpananWajibRow[] = rows.map((r: any) => ({
        id: r.id, // ← PASTIKAN INI nomor anggota (KCM/2026/0002)
        nama: r.nama,
        bulan: r.bulan,
        nominal: Number(r.nominal) || 0,
        tanggal: r.tanggal ?? null,
        status: r.status === "Lunas" ? "Lunas" : "Menunggak",
      }));


      setData(mapped);
    } catch (e) {
      console.error("Gagal load simpanan wajib:", e);
    } finally {
      setLoading(false);
    }
  }

  load();
}, []);


useEffect(() => {
  async function loadSummary() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/wajib/summary`,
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
  label="Anggota Aktif"
  value={summary?.anggota_aktif ?? "-"}
  accent="indigo"
/>

<SummaryCard
  icon={Wallet}
  label="Total Setoran"
  value={
    summary?.total_setoran != null
      ? summary.total_setoran.toLocaleString("id-ID")
      : "-"
  }
  accent="emerald"
/>

<SummaryCard
  icon={CalendarClock}
  label="Bulan Berjalan"
  value={summary?.bulan ?? "-"}
  accent="cyan"
/>

<SummaryCard
  icon={AlertTriangle}
  label="Menunggak"
  value={
    summary?.menunggak != null
      ? `${summary.menunggak} Anggota`
      : "-"
  }
  accent="red"
/>

      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        {/* HEADER TABLE */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-semibold text-gray-700 dark:text-gray-200">
            Data Simpanan Wajib
          </h3>

          <ActionButton
            size="sm"
            icon={<Plus size={20} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/simpanan/wajib/tambah")
            }
          >
            Tambah Simpanan
          </ActionButton>
        </div>

        {/* TABLE */}
        <CartTable<SimpananWajibRow>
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
