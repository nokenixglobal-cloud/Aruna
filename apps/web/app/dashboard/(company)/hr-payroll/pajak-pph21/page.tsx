//=============================================================================
// D:\aruna\apps\web\app\dashboard\hr-payroll\pajak-pph21\page.tsx
//=============================================================================

"use client";

import { useEffect, useState } from "react";
import {
  Percent,
  Users,
  FileText,
  Calculator,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";

import GlassCard from "@/components/ui/cards/GlassCard";
import PageHeader from "@/components/ui/common/PageHeader";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= API ================= */
const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

/* ================= TYPES ================= */
type ManPower = {
  id: string;
  nama: string;
  email?: string;
  jabatan_name?: string;
  status: "pending" | "approved" | "rejected";
};

export default function PajakPPh21Page() {
  const router = useRouter();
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

  const activeEmployees = data.filter(
    (d) => d.status === "approved"
  );

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Pajak PPh 21"
        subtitle="Pengelolaan pajak penghasilan karyawan (PPh 21)"
        className="mt-8"
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <GlassCard className="flex items-center gap-3">
          <Users className="text-primary" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Karyawan Aktif
            </p>
            <p className="text-lg font-bold">
              {activeEmployees.length}
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <Calculator className="text-green-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Status Perhitungan
            </p>
            <p className="text-lg font-bold">
              Belum diproses
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <Percent className="text-blue-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Tarif Pajak
            </p>
            <p className="text-lg font-bold">
              Progressive
            </p>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-3">
          <FileText className="text-purple-500" />
          <div>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Bukti Potong
            </p>
            <p className="text-lg font-bold">
              —
            </p>
          </div>
        </GlassCard>
      </div>

      {/* TABLE */}
      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg">
          Data Pajak PPh 21 Karyawan
        </h3>

        {loading && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Memuat data karyawan...
          </p>
        )}

        {!loading && activeEmployees.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Belum ada karyawan aktif.
          </p>
        )}

        {!loading && activeEmployees.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div
              className="
                grid grid-cols-[60px_1fr_1fr_160px_120px]
                px-3 py-2 rounded-xl
                text-xs font-semibold
                text-gray-500 dark:text-slate-400
                bg-gray-50 dark:bg-slate-800/60
              "
            >
              <div>No</div>
              <div>Nama</div>
              <div>Jabatan</div>
              <div>Status Pajak</div>
              <div className="text-right">Aksi</div>
            </div>

            {/* ROWS */}
            {activeEmployees.map((k, i) => (
              <div
                key={k.id}
                className="
                  grid grid-cols-[60px_1fr_1fr_160px_120px]
                  items-center
                  px-3 py-3 rounded-xl
                  border
                  bg-white dark:bg-slate-900
                  border-gray-200 dark:border-slate-700
                  hover:bg-gray-50 dark:hover:bg-slate-800/60
                  transition
                "
              >
                <div className="text-sm text-gray-500">
                  {i + 1}
                </div>

                <div>
                  <p className="font-semibold">
                    {k.nama}
                  </p>
                  {k.email && (
                    <p className="text-xs text-gray-500">
                      {k.email}
                    </p>
                  )}
                </div>

                <div className="text-sm text-gray-600 dark:text-slate-400">
                  {k.jabatan_name || "—"}
                </div>

                <div>
                  <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300">
                    Belum dihitung
                  </span>
                </div>

                <div className="flex justify-end">
                  <ActionButton
                    variant="secondary"
                    icon={ArrowRight}
                    onClick={() =>
                      router.push(
                        `/dashboard/hr-payroll/pajak-pph21/${k.id}`
                      )
                    }
                  >
                    Detail
                  </ActionButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
