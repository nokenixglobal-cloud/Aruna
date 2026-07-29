//=========================================================================
// 📄 D:\aruna\apps\web\app\dashboard\anggota-shu\shu\per-anggota\page.tsx
//=========================================================================

//=========================================================================
// 📄 D:\aruna\apps\web\app\dashboard\anggota-shu\shu\per-anggota\page.tsx
//=========================================================================

"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Users, ArrowLeft, Wallet, Eye, Lock } from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import SearchInput from "@/components/ui/forms/SearchInput";
import SelectDropdown from "@/components/ui/forms/SelectDropdown";
import TotalsSection from "@/components/ui/common/TotalsSection";
import CartTable, { TableColumn } from "@/components/ui/tables/CartTable";
import StatusPill from "@/components/ui/common/StatusPill";

/* =========================
 * TYPES (REAL DATA FROM BE)
 * ========================= */
type SHUAnggotaRow = {
  id: string;
  nomor_anggota: string;
  nama_anggota: string;
  total_simpanan: number;
  bobot: number;
  nominal_shu: number;
  status_anggota: "belum" | "sudah";
};

/* =========================
 * PAGE
 * ========================= */
export default function SHUPerAnggotaPage() {
  const router = useRouter();

  /* ================= STATE ================= */
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [data, setData] = useState<SHUAnggotaRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState<any>(null);

  /* ================= STATUS SHU ================= */
  const isSHULocked = active?.status === "terkunci";

  /* ================= FETCH SHU ACTIVE ================= */
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/active`, {
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then(setActive)
      .catch(() => setActive(null));
  }, []);

  /* ================= FETCH SHU ANGGOTA ================= */
  useEffect(() => {
    if (!active?.id) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/shu/anggota/${active.id}`,
          { credentials: "include" }
        );

        if (!res.ok) return;

        const json = await res.json();
        setData(json || []);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [active?.id]);

  /* ================= FILTER CLIENT SIDE ================= */
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const matchSearch =
        !search ||
        row.nomor_anggota.toLowerCase().includes(search.toLowerCase()) ||
        row.nama_anggota.toLowerCase().includes(search.toLowerCase());

      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "BELUM" && row.status_anggota === "belum") ||
        (statusFilter === "SUDAH" && row.status_anggota === "sudah");

      return matchSearch && matchStatus;
    });
  }, [data, search, statusFilter]);

  /* ================= TABLE ================= */
  const columns: TableColumn<SHUAnggotaRow>[] = [
    {
      key: "nomor_anggota",
      label: "Nomor Anggota",
    },
    {
      key: "nama_anggota",
      label: "Nama Anggota",
    },    
    {
      key: "total_simpanan",
      label: "Total Simpanan",
      align: "right",
      render: (row) =>
        `Rp ${Number(row.total_simpanan || 0).toLocaleString("id-ID")}`,
    },
    {
      key: "bobot",
      label: "Bobot (%)",
      align: "center",
      render: (row) =>
        `${(Number(row.bobot || 0) * 100).toFixed(2)}%`,
    },
    {
      key: "nominal_shu",
      label: "Hak SHU",
      align: "right",
      render: (row) => (
        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
          Rp {Number(row.nominal_shu || 0).toLocaleString("id-ID")}
        </span>
      ),
    },
    {
      key: "status_anggota",
      label: "Status",
      width: "180px",
      render: (row) => (
        <StatusPill
          status={row.status_anggota === "sudah" ? "approved" : "pending"}
        />
      ),
    },
    {
      key: "actions",
      label: "",
      width: "120px",
      align: "center",
      render: (row) =>
        row.status_anggota === "belum" ? (
          <ActionButton
            size="xs"
            icon={<Wallet size={14} />}
            disabled={
              active?.status !== "terkunci" ||
              row.status_anggota !== "belum"
            }
            onClick={() =>
              router.push("/dashboard/anggota-shu/shu/pencairan")
            }
          >
            Cairkan
          </ActionButton>
        ) : (
          <ActionButton 
            size="xs" 
            variant="ghost" 
            icon={<Eye size={14} />}>
            Detail
          </ActionButton>
        ),
    },
  ];

  /* ================= RENDER ================= */
  return (
    <div className="px-2 pb-24 space-y-6">
      {/* ================= HEADER ================= */}
      <PageHeader
        title="SHU per Anggota"
        subtitle="Hak SHU individual (final & terkunci)"
        icon={<Users size={22} />}
        className="mt-8"
        actions={
          <div className="flex gap-2">
            <ActionButton
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={() => router.push("/dashboard/anggota-shu/shu/perhitungan")}
            >
              Kembali
            </ActionButton>

            <ActionButton
              variant="secondary"
              icon={<Wallet size={14} />}
              disabled={!isSHULocked}
              onClick={() =>
                router.push("/dashboard/anggota-shu/shu/pencairan")
              }
            >
              Proses Pencairan SHU
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Periode" value={active?.periode_tahun ?? "-"} />
        <StatCard
          title="Anggota Berhak SHU"
          value={data.length.toString()}
        />
        <StatCard
          title="Total SHU"
          value={
            active?.total_shu
              ? `Rp ${Number(active.total_shu).toLocaleString("id-ID")}`
              : "-"
          }
        />
        <StatCard
          title="Status SHU"
          value={isSHULocked ? "Terkunci" : "Belum Dikunci"}
          icon={<Lock size={16} />}
        />
      </div>

      {/* ================= FILTER ================= */}
      <GlassCard>
        <ActionBar
          title="Daftar SHU Anggota"
          subtitle="Gerbang resmi pencairan SHU"
          actions={
            <div className="flex gap-4 w-full">
              <div className="flex-1 min-w-[420px]">
                <SearchInput
                  placeholder="Cari nomor / nama anggota..."
                  value={search}
                  onChange={setSearch}
                />
              </div>

              <div className="w-64">
                <SelectDropdown
                  placeholder="Status"
                  value={statusFilter}
                  onChange={(v) => setStatusFilter(v as string)}
                  options={[
                    { label: "Semua", value: "ALL" },
                    { label: "Belum Dicairkan", value: "BELUM" },
                    { label: "Sudah Dicairkan", value: "SUDAH" },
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
          data={filteredData}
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
            { label: "Sumber Data", value: "Perhitungan SHU (Terkunci)" },
            {
              label: "Akses Pencairan",
              value: isSHULocked ? "Diizinkan" : "Ditolak",
            },
            { label: "Audit Trail", value: "Aktif" },
          ]}
        />
      </GlassCard>
    </div>
  );
}