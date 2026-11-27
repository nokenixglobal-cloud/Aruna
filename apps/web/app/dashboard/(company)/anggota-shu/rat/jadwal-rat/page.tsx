//=============================================================//
// apps\web\app\dashboard\anggota-shu\rat\jadwal-rat\page.tsx
//=============================================================//

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  ArrowLeft,
  Plus,
  Video,
  MapPin,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import CartTable, { TableColumn } from "@/components/company/units/pos-penjualan/CartTable";

/* =========================
 * TYPES
 * ========================= */

type RatStatus = "draft" | "berjalan" | "selesai" | "disahkan";

type JadwalRatRow = {
  id: string;
  tahun_buku: number;
  tanggal_mulai: string | null;
  tanggal_selesai: string | null;
  lokasi: string;
  media: "Offline" | "Online" | "Hybrid";
  status: RatStatus;
};


/* =========================
 * PAGE
 * ========================= */

export default function JadwalRatPage() {
  const router = useRouter();

  const [rows, setRows] = useState<JadwalRatRow[]>([]);
  const [loading, setLoading] = useState(true);

  /* =========================
   * FETCH
   * ========================= */

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/koperasi/rat/jadwal`,
          { credentials: "include" }
        );

        if (!res.ok) return;

        const json = await res.json();
        setRows(json.data || []);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  /* =========================
   * SUMMARY
   * ========================= */
  const formatTanggalJam = (iso: string) =>
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jayapura",
    }).format(new Date(iso));

  const formatWIT = (iso: string) =>
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jayapura",
    }).format(new Date(iso));
  
  
  const summary = useMemo(() => {
    return {
      total: rows.length,
      draft: rows.filter((r) => r.status === "draft").length,
      berjalan: rows.filter((r) => r.status === "berjalan").length,
      disahkan: rows.filter((r) => r.status === "disahkan").length,
    };
  }, [rows]);

  /* =========================
   * TABLE
   * ========================= */

  const columns: TableColumn<JadwalRatRow>[] = [
    {
      key: "tahun_buku",
      label: "Tahun Buku",
      width: "140px",
    },
{
  key: "tanggal_mulai",
  label: "Tanggal & Waktu RAT",
  width: "280px",
  render: (row) => (
    <div className="text-sm leading-snug">
      {row.tanggal_mulai && row.tanggal_selesai ? (
        <>
          <div>{formatWIT(row.tanggal_mulai)} WIT</div>
          <div className="text-gray-400">
            s.d {formatWIT(row.tanggal_selesai)} WIT
          </div>
        </>
      ) : (
        "-"
      )}
    </div>
  ),
},
    {
      key: "lokasi",
      label: "Lokasi",
      render: (row) => (
        <div className="flex items-center gap-1">
          <MapPin size={14} />
          <span>{row.lokasi}</span>
        </div>
      ),
    },
    {
      key: "media",
      label: "Media",
      width: "140px",
      align: "center",
      render: (row) => (
        <div className="flex items-center justify-center gap-1">
          {row.media !== "Offline" && <Video size={14} />}
          <span>{row.media}</span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: "160px",
      align: "center",
      render: (row) => {
        const badge =
          row.status === "draft"
            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
            : row.status === "berjalan"
            ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
            : row.status === "disahkan"
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
            : "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300";

        const label =
          row.status === "draft"
            ? "Draft"
            : row.status === "berjalan"
            ? "Berjalan"
            : row.status === "disahkan"
            ? "Disahkan"
            : "Selesai";

        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${badge}`}
          >
            {label}
          </span>
        );
      },
    },
  ];

  /* =========================
   * RENDER
   * ========================= */

  return (
    <div className="px-4 pb-24 space-y-8">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Jadwal RAT"
        subtitle="Rapat Anggota Tahunan Koperasi"
        icon={<CalendarClock size={18} />}
        actions={
          <div className="flex gap-2">
            <ActionButton
              size="sm"
              variant="secondary"
              icon={<ArrowLeft size={14} />}
              onClick={() =>
                router.push("/dashboard/anggota-shu/rat")
              }
            >
              Kembali
            </ActionButton>

            <ActionButton
              size="sm"
              variant="secondary"
              icon={<Plus size={14} />}
              onClick={() =>
                router.push(
                  "/dashboard/anggota-shu/rat/jadwal-rat/tambah-jadwal"
                )
              }
            >
              Tambah Jadwal RAT
            </ActionButton>
          </div>
        }
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <SummaryCard label="Total RAT" value={summary.total} accent="indigo" />
        <SummaryCard label="Draft" value={summary.draft} accent="amber" />
        <SummaryCard label="Berjalan" value={summary.berjalan} accent="cyan" />
        <SummaryCard label="Disahkan" value={summary.disahkan} accent="emerald" />
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard>
        <CartTable
          columns={columns}
          data={rows}
          loading={loading}
          showIndex
          striped
          hoverable
          stickyHeader
          onRowClick={(row) =>
            router.push(
              `/dashboard/anggota-shu/rat/jadwal-rat/${row.id}`
            )
          }
        />
      </GlassCard>

    </div>
  );
}