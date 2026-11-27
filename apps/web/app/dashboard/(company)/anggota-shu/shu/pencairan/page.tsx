//==========================================================
// apps\web\app\dashboard\anggota-shu\shu\pencairan\page.tsx
//==========================================================

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Wallet,
  ArrowLeft,
  Send,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import SearchInput from "@/components/ui/forms/SearchInput";
import SearchableSelect from "@/components/ui/forms/SearchableSelect";
import TotalsSection from "@/components/company/units/pos-penjualan/TotalsSection";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

/* =========================
 * TYPES
 * ========================= */

type PencairanRow = {
  shu_anggota_id: string;
  nomor_anggota: string;
  nama: string;
  nominal_shu: number;
  metode_pencairan: string;
  status_pencairan: "belum" | "proses" | "cair";
};


/* =========================
 * PAGE
 * ========================= */

export default function PencairanSHUPage() {

  const [rows, setRows] = useState<PencairanRow[]>([]);
  const [loading, setLoading] = useState(false);  
  const router = useRouter();
  const [summary, setSummary] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const columns: TableColumn<PencairanRow>[] = [
  { key: "nomor_anggota", label: "Nomor Anggota", width: "160px" },
  { key: "nama", label: "Nama Anggota", width: "160px"  },
  {
    key: "nominal_shu",
    label: "Jumlah SHU",
    width: "160px",
    align: "right",
    render: (row) => (
      <span className="font-semibold text-emerald-600">
        Rp {Number(row.nominal_shu).toLocaleString("id-ID")}
      </span>
    ),
  },
  {
    key: "metode_pencairan",
    label: "Metode Pencairan",
    width: "180px",
  },
  {
    key: "status_pencairan",
    label: "Status",
    width: "160px",
    render: (row) => (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          row.status_pencairan === "cair"
            ? "bg-emerald-100 text-emerald-700"
            : row.status_pencairan === "proses"
            ? "bg-blue-100 text-blue-700"
            : "bg-slate-200 text-slate-700"
        }`}
      >
        {row.status_pencairan === "cair"
          ? "Dicairkan"
          : row.status_pencairan === "proses"
          ? "Disetujui"
          : "Draft"}
      </span>
    ),
  },
    {
      key: "actions",
      label: "",
      width: "120px",
      align: "center",
      render: (row) => (
        <ActionButton
          size="sm"
          variant="ghost"
          icon={<Eye size={14} />}
          onClick={() =>
            router.push(
              `/dashboard/anggota-shu/shu/pencairan/${row.shu_anggota_id}`
            )
          }
        >
          Detail
        </ActionButton>
      ),
    },
  ];

  const handleApprove = async (id: string) => {
    await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/${id}/status`,
      {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "proses" }),
      }
    );
  };

  const [activeShu, setActiveShu] = useState<any>(null);


useEffect(() => {
  fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/active`, {
    credentials: "include",
  })
    .then(r => r.ok ? r.json() : null)
    .then(setActiveShu);
}, []);


useEffect(() => {
  if (!activeShu?.id) return;

  fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/${activeShu.id}/summary`,
    { credentials: "include" }
  )
    .then(r => r.ok ? r.json() : null)
    .then(setSummary);
}, [activeShu?.id]);
  

useEffect(() => {
  if (!activeShu?.id) return;

  setLoading(true);
  fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/pencairan/${activeShu.id}`,
    { credentials: "include" }
  )
    .then((r) => (r.ok ? r.json() : []))
    .then((data) =>
      setRows(
        data.map((r: any) => ({
          shu_anggota_id: r.shu_anggota_id,
          nomor_anggota: r.nomor_anggota,
          nama: r.nama,
          nominal_shu: Number(r.nominal_shu),
          metode_pencairan: r.metode_pencairan ?? "-",
          status_pencairan: r.status_pencairan,
        }))
      )
    )
    .finally(() => setLoading(false));
}, [activeShu?.id]);
    
const filteredRows = rows.filter((row) => {
  const matchSearch =
    row.nomor_anggota.toLowerCase().includes(search.toLowerCase()) ||
    row.nama.toLowerCase().includes(search.toLowerCase());

  const matchStatus =
    statusFilter === "ALL" ||
    row.status_pencairan === statusFilter;

  return matchSearch && matchStatus;
});

  return (
    <div className="px-2 pb-24 space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Pencairan SHU"
        subtitle="Proses pencairan SHU anggota secara resmi"
        icon={<Wallet size={22} />}
        className="mt-8"               
        actions={
          <ActionButton
            variant="secondary"
            icon={<ArrowLeft size={14} />}
            onClick={() => router.push("/dashboard/anggota-shu/shu")}
          >
            Kembali
          </ActionButton>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Periode" value={summary?.periode ?? "-"} />
        <StatCard
          title="Total SHU Siap Cair"
          value={
            summary?.total_shu
              ? `Rp ${Number(summary.total_shu).toLocaleString("id-ID")}`
              : "-"
          }
        />
        <StatCard
          title="Anggota Belum Cair"
          value={summary?.anggota_belum_cair ?? "-"}
        />
        <StatCard
          title="Status SHU"
          value={summary?.status ?? "-"}
        />
      </div>

      {/* ================= STATUS GLOBAL ================= */}
      <GlassCard>
        <SummaryCard
          title="Status Sistem Pencairan"
          description="Berbasis SHU terkunci & RAT"
          value="Aktif"
          icon={<CheckCircle size={18} />}
        />

        <TotalsSection
          items={[
            { label: "Sumber Data", value: "SHU Per Anggota (Terkunci)" },
            { label: "Edit Manual", value: "Tidak Diizinkan" },
            { label: "Audit Trail", value: "Aktif" },
          ]}
        />
      </GlassCard>

      {/* ================= FILTER ================= */}
      <GlassCard>
        <ActionBar
          title="Daftar Pencairan SHU"
          subtitle="Workflow pencairan per anggota"
          actions={
          <div className="flex gap-4 w-full">
            <div className="flex-1 min-w-[420px]">
              <SearchInput
                placeholder="Cari anggota..."
                value={search}
                onChange={setSearch}
              />
            </div>

            <div className="w-56">
              <SearchableSelect
                placeholder="Status"
                value={statusFilter}
                onChange={(v) => setStatusFilter(v as string)}
                options={[
                  { label: "Semua", value: "ALL" },
                  { label: "Draft", value: "belum" },
                  { label: "Disetujui", value: "proses" },
                  { label: "Dicairkan", value: "cair" },
                ]}
              />
            </div>
          </div>
          }
        />
      </GlassCard>

      {/* ================= TABLE ================= */}
      <GlassCard className="p-0">
        <CartTable
          columns={columns}
          data={filteredRows}
          loading={loading}
          showIndex
          striped
          hoverable
          stickyHeader
        />
      </GlassCard>

      {/* ================= ACTION GLOBAL ================= */}
      <GlassCard>
        <div className="flex flex-wrap gap-2 justify-end">
          <ActionButton
            variant="outline"
            icon={<XCircle size={16} />}
          >
            Tolak Pengajuan
          </ActionButton>

          <ActionButton
            variant="outline"
            icon={<CheckCircle size={16} />}
            disabled
          >
            Setujui Pencairan
          </ActionButton>

          <ActionButton
            icon={<Send size={16} />}
          >
            Tandai Dicairkan
          </ActionButton>
        </div>
      </GlassCard>
    </div>
  );
}
