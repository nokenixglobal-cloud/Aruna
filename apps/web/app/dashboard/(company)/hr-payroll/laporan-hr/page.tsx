//=============================================================================
// D:\aruna\apps\web\app\dashboard\hr-payroll\laporan-hr\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  CalendarCheck,
  Wallet,
  FileText,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= TYPES ================= */
type ManPower = {
  id: string;
  nama: string;
  status: "pending" | "approved" | "rejected";
};

export default function LaporanHRPage() {
  const [data, setData] = useState<ManPower[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH MAN POWER ================= */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/company/manpower`, {
          credentials: "include",
        });
        if (!res.ok) return;

        const json = await res.json();
        setData(json?.data ?? []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const total = data.length;
  const aktif = data.filter((d) => d.status === "approved").length;
  const pending = data.filter((d) => d.status === "pending").length;
  const nonaktif = data.filter((d) => d.status === "rejected").length;

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Laporan HR"
        subtitle="Ringkasan data sumber daya manusia perusahaan"
        className="mt-8"
      />

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="flex items-center gap-3">
          <Users className="text-primary" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Total Karyawan
            </p>
            <p className="text-lg font-bold">{total}</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <UserCheck className="text-green-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Karyawan Aktif
            </p>
            <p className="text-lg font-bold">{aktif}</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <UserX className="text-red-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Tidak Aktif
            </p>
            <p className="text-lg font-bold">{nonaktif}</p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <CalendarCheck className="text-yellow-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Pending / Proses
            </p>
            <p className="text-lg font-bold">{pending}</p>
          </div>
        </GlassCard>
      </div>

      {/* RINGKASAN MODUL */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="flex items-center gap-3">
          <CalendarCheck className="text-blue-500" />
          <div>
            <p className="font-semibold">Absensi & Cuti</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Ringkasan kehadiran karyawan
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <Wallet className="text-green-500" />
          <div>
            <p className="font-semibold">Payroll & Gaji</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Rekap penggajian karyawan
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <FileText className="text-purple-500" />
          <div>
            <p className="font-semibold">Kontrak & Dokumen</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Status kontrak & dokumen SDM
            </p>
          </div>
        </GlassCard>
      </div>

      {/* LOADING */}
      {loading && (
        <p className="text-sm text-gray-500 dark:text-slate-400">
          Memuat laporan HR...
        </p>
      )}
    </div>
  );
}
