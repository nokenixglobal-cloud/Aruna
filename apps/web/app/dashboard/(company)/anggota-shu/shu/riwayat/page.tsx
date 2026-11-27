//========================================================
// apps\web\app\dashboard\anggota-shu\shu\riwayat\page.tsx
//========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  History,
  ArrowLeft,
  Eye,
  FileDown,
  Lock,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

/* =========================
 * TYPES
 * ========================= */

type SHURiwayatRow = {
  periode: string;
  total_shu: number;
  jumlah_anggota: number;
  status: "Terkunci" | "Draf";
  ditetapkan_oleh: string;
};

/* =========================
 * PAGE
 * ========================= */

export default function SHURiwayatPage() {
  const router = useRouter();
  const [rows, setRows] = useState<SHURiwayatRow[]>([]);
  const [loading, setLoading] = useState(false);
  

  const columns: TableColumn<SHURiwayatRow>[] = [
    { key: "periode", label: "Periode", width: "140px" },
    {
      key: "total_shu",
      label: "Total SHU",
      align: "right",
      render: (row) => (
        <span className="font-semibold">
          Rp {row.total_shu.toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "jumlah_anggota",
      label: "Anggota Berhak",
      align: "center",
    },
    {
      key: "status",
      label: "Status",
      align: "center",
      render: (row) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold
            ${
              row.status === "Terkunci"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                : "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
            }`}
        >
          {row.status}
        </span>
      ),
    },
    { key: "ditetapkan_oleh", label: "Ditetapkan Oleh" },
    {
      key: "actions",
      label: "",
      width: "120px",
      align: "center",
      render: (row) => (
        <div className="flex gap-1 justify-center">
          <ActionButton
            size="xs"
            variant="ghost"
            icon={<Eye size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/shu/per-anggota")
            }
          >
            Detail
          </ActionButton>
        </div>
      ),
    },
  ];

  useEffect(() => {
    setLoading(true);
    fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/riwayat`,
      { credentials: "include" }
    )
      .then(r => (r.ok ? r.json() : []))
      .then((data) =>
        setRows(
          data.map((r: any) => ({
            periode: String(r.tahun_buku),
            total_shu: Number(r.total_shu),
            jumlah_anggota: Number(r.jumlah_anggota),
            status: r.status === "terkunci" ? "Terkunci" : "Draf",
            ditetapkan_oleh: r.ditetapkan_oleh ?? "-",
          }))
        )
      )
      .finally(() => setLoading(false));
  }, []);


  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Riwayat SHU"
        subtitle="Histori SHU yang telah ditetapkan dan dikunci"
        icon={<History size={22} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() =>
              router.push("/dashboard/anggota-shu/shu")
            }
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Periode" value={rows.length} />
        <StatCard
          title="Periode Terakhir"
          value={rows[0]?.periode ?? "-"}
        />
        <StatCard
          title="Total SHU Terakhir"
          value={
            rows[0]
              ? `Rp ${rows[0].total_shu.toLocaleString("id-ID")}`
              : "-"
          }
        />
        <StatCard title="Status Data" value={rows[0]?.status ?? "-"} />
      </div>

      {/* ================= FILTER ================= */}
      <GlassCard>
        <ActionBar
          title="Daftar Riwayat SHU"
          subtitle="Data final & siap audit"
          actions={
            <div className="w-80">
              <SearchableSelect
                placeholder="Pilih Periode"
                options={[
                  { label: "Semua Periode", value: "ALL" },
                  { label: "2025", value: "2025" },
                  { label: "2024", value: "2024" },
                  { label: "2023", value: "2023" },
                ]}
              />
            </div>
          }

        />
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-0">
        <CartTable
          columns={columns}
          data={rows}
          loading={loading}
          showIndex
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>

      {/* ================= VALIDASI ================= */}
      <GlassCard>
        <TotalsSection
          items={[
            { label: "Edit Manual", value: "Tidak Diizinkan" },
            { label: "Sumber Data", value: "Perhitungan SHU (Terkunci)" },
            { label: "Dokumen RAT", value: "Dapat Dihasilkan" },
          ]}
        />
      </GlassCard>
    </div>
  );
}
