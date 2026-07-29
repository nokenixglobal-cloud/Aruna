//=======================================================================
// D:\aruna\apps\web\app\dashboard\anggota-shu\simpanan\page.tsx
//=======================================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PiggyBank,
  Wallet,
  HandCoins,
  CalendarClock,
  ChevronDown,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";

/* =====================================================
 * TYPES
 * ===================================================== */

type SimpananRow = {
  id: string;
  nomor: string;
  nama: string;
  status: "Aktif" | "Pasif";
  total_simpanan: number;
};

type AnggotaRow = {
  id: string;
  nomor: string;
  nama: string;
  status: "Aktif" | "Pasif";
  total_simpanan: number;

  simpanan_pokok: number;
  simpanan_wajib: number;
  simpanan_sukarela: number;
  simpanan_berjangka: number;
};



/* =====================================================
 * PAGE
 * ===================================================== */

export default function AnggotaSimpananPage() {
  const router = useRouter();
  const [data, setData] = useState<AnggotaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<any>(null);

  const [jenisFilter, setJenisFilter] = useState<
    "all" | "pokok" | "wajib" | "sukarela" | "berjangka"
  >("all");


  /* =========================
   * TABLE CONFIG
   * ========================= */

const columns: TableColumn<AnggotaRow>[] = [
  {
    key: "nomor",
    label: "ID Anggota",
    width: "140px",
  },
  {
    key: "nama",
    label: "Nama Anggota",
    width: "220px",
    render: (row) => (
      <div className="truncate font-medium" title={row.nama}>
        {row.nama}
      </div>
    ),
  },
  {
    key: "simpanan_pokok",
    label: "Pokok (Rp)",
    align: "right",
    width: "140px",
    render: (row) => row.simpanan_pokok.toLocaleString("id-ID"),
  },
  {
    key: "simpanan_wajib",
    label: "Wajib (Rp)",
    align: "right",
    width: "140px",
    render: (row) => row.simpanan_wajib.toLocaleString("id-ID"),
  },
  {
    key: "simpanan_sukarela",
    label: "Sukarela (Rp)",
    align: "right",
    width: "150px",
    render: (row) => row.simpanan_sukarela.toLocaleString("id-ID"),
  },
  {
    key: "simpanan_berjangka",
    label: "Berjangka (Rp)",
    align: "right",
    width: "150px",
    render: (row) => row.simpanan_berjangka.toLocaleString("id-ID"),
  },
  {
    key: "total_simpanan",
    label: "Total (Rp)",
    align: "right",
    width: "160px",
    render: (row) => (
      <span className="font-semibold">
        {row.total_simpanan.toLocaleString("id-ID")}
      </span>
    ),
  },
  {
    key: "status",
    label: "Status",
    align: "center",
    width: "110px",
    render: (row) => (
      <span
        className={`px-2 py-1 rounded-full text-xs font-semibold ${
          row.status === "Aktif"
            ? "bg-emerald-100 text-emerald-700"
            : "bg-amber-100 text-amber-700"
        }`}
      >
        {row.status}
      </span>
    ),
  },
];




useEffect(() => {
  async function load() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/koperasi/anggota`,
        { credentials: "include" }
      );

      const json = await res.json();
      const rows = Array.isArray(json) ? json : json.data || [];

      const mapped: AnggotaRow[] = rows.map((a: any) => ({
        id: a.id,
        nomor: a.nomor_anggota,
        nama: a.nama,
        status: a.status === "aktif" ? "Aktif" : "Pasif",
        total_simpanan: Number(a.total_simpanan) || 0,

        simpanan_pokok: Number(a.simpanan_pokok) || 0,
        simpanan_wajib: Number(a.simpanan_wajib) || 0,
        simpanan_sukarela: Number(a.simpanan_sukarela) || 0,
        simpanan_berjangka: Number(a.simpanan_berjangka) || 0,
      }));


      setData(mapped);
    } catch (err) {
      console.error("Gagal load simpanan:", err);
    } finally {
      setLoading(false);
    }
  }

  load();
}, []);

useEffect(() => {
  async function loadSummary() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/simpanan/summary`,
      { credentials: "include" }
    );
    const json = await res.json();
    setSummary(json);
  }

  loadSummary();
}, []);

const filteredData = data.filter((row) => {
  if (jenisFilter === "all") return true;
  if (jenisFilter === "pokok") return row.simpanan_pokok > 0;
  if (jenisFilter === "wajib") return row.simpanan_wajib > 0;
  if (jenisFilter === "sukarela") return row.simpanan_sukarela > 0;
  if (jenisFilter === "berjangka") return row.simpanan_berjangka > 0;
  return true;
});


const totalSimpanan = data.reduce(
  (acc, d) => acc + d.total_simpanan,
  0
);

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Simpanan"
        subtitle="Kelola dan pantau seluruh simpanan anggota"
        icon={<PiggyBank size={24} />}
        gradient
        className="mt-3"
        actions={
          <div className="flex flex-wrap gap-2">
            <ActionButton
              size="sm"
              icon={<Wallet size={14} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/simpanan/pokok")
              }
            >
              Simpanan Pokok
            </ActionButton>

            <ActionButton
              size="sm"
              variant="secondary"
              icon={<PiggyBank size={14} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/simpanan/wajib")
              }
            >
              Simpanan Wajib
            </ActionButton>

            <ActionButton
              size="sm"
              variant="outline"
              icon={<HandCoins size={14} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/simpanan/sukarela")
              }
            >
              Simpanan Sukarela
            </ActionButton>

            <ActionButton
              size="sm"
              variant="ghost"
              icon={<CalendarClock size={14} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/simpanan/berjangka")
              }
            >
              Simpanan Berjangka
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
        <SummaryCard
          icon={PiggyBank}
          label="Total Simpanan"
          value={`Rp ${totalSimpanan.toLocaleString("id-ID")}`}
          accent="emerald"
        />

        <SummaryCard
          icon={PiggyBank}
          label="Simpanan Pokok"
          value={
            summary?.total_pokok != null
              ? `Rp ${Number(summary.total_pokok).toLocaleString("id-ID")}`
              : "-"
          }
          accent="indigo"
        />

        <SummaryCard
          icon={Wallet}
          label="Simpanan Wajib"
          value={
            summary?.total_wajib != null
              ? `Rp ${Number(summary.total_wajib).toLocaleString("id-ID")}`
              : "-"
          }
          accent="blue"
        />

        <SummaryCard
          icon={HandCoins}
          label="Simpanan Sukarela"
          value={
            summary?.total_sukarela != null
              ? `Rp ${Number(summary.total_sukarela).toLocaleString("id-ID")}`
              : "-"
          }
          accent="cyan"
        />

        <SummaryCard
          icon={CalendarClock}
          label="Simpanan Berjangka"
          value={
            summary?.total_berjangka != null
              ? `Rp ${Number(summary.total_berjangka).toLocaleString("id-ID")}`
              : "-"
          }
          accent="emerald"
        />
      </div>

      {/* ================= DATA TABLE ================= */}
      <GlassCard>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
          <h3 className="font-semibold text-gray-700 dark:text-gray-200">
            Data Simpanan Anggota
          </h3>

        <SelectDropdown
          placeholder="Filter Jenis Simpanan"
          value={jenisFilter}
          onChange={(v) => setJenisFilter(v as typeof jenisFilter)}
          options={[
            { label: "Semua Simpanan", value: "all" },
            { label: "Simpanan Pokok", value: "pokok" },
            { label: "Simpanan Wajib", value: "wajib" },
            { label: "Simpanan Sukarela", value: "sukarela" },
            { label: "Simpanan Berjangka", value: "berjangka" },
          ]}
        />

        </div>
        <CartTable<AnggotaRow>
          columns={columns}
          data={filteredData}
          loading={loading}
          showIndex
          striped
          hoverable
          stickyHeader
          onRowClick={(row) =>
            router.push(`/dashboard/anggota-shu/anggota/${row.id}`)
          }
        />
      </GlassCard>
    </div>
  );
}
