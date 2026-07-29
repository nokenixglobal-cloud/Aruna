//=============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\hutang\page.tsx
//=============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CreditCardIcon,
  Wallet,
  CheckCircle,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import StatCard from "@/components/ui/cards/StatCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type HutangStatus = "AKTIF" | "JATUH_TEMPO" | "LUNAS";

type HutangItem = {
  id: string;
  tanggal: string;
  kreditur: string;
  kategori: string;
  nilai_awal: number;
  total_dibayar: number;
  sisa_hutang: number;
  jatuh_tempo: string;
  status: HutangStatus;
};

/* ================= PAGE ================= */

export default function HutangPage() {
  const [data, setData] = useState<HutangItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await axios.get("/company/accounting/liabilities");
        if (!mounted) return;

        const rows: HutangItem[] = (Array.isArray(res.data)
          ? res.data
          : res.data?.data || []
        ).map((r: any) => ({
          id: r.id,
          tanggal: r.transaction_date,
          kreditur: r.creditor_name,
          kategori: r.category,
          nilai_awal: Number(r.principal_amount || 0),
          total_dibayar:
            Number(r.principal_amount || 0) -
            Number(r.outstanding_amount || 0),
          sisa_hutang: Number(r.outstanding_amount || 0),
          jatuh_tempo: r.due_date,
          status:
            r.status === "PAID"
              ? "LUNAS"
              : r.status === "OVERDUE"
              ? "JATUH_TEMPO"
              : "AKTIF",
        }));

        setData(rows);

      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  /* ================= SUMMARY ================= */

  const hutangAktif = data.filter(
    (d) => d.status !== "LUNAS"
  );

  const totalHutang = useMemo(
    () =>
      hutangAktif.reduce(
        (s, i) => s + Number(i.sisa_hutang || 0),
        0
      ),
    [hutangAktif]
  );

  const jatuhTempo = hutangAktif.filter(
    (d) => d.status === "JATUH_TEMPO"
  ).length;

  const lunas = data.filter(
    (d) => d.status === "LUNAS"
  ).length;

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      {/* HEADER */}
      <PageHeader
        title="Hutang & Pinjaman"
        subtitle="Kewajiban perusahaan, termasuk angsuran dan pelunasan"
        icon={<CreditCardIcon size={24} />}
        className="mt-8"
        actions={
          <ActionButton
            variant="secondary"
            onClick={() =>
              window.location.assign(
                "/dashboard/keuangan/hutang/tambah"
              )
            }
          >
            Tambah Hutang
          </ActionButton>
        }
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Sisa Hutang"
          value={`Rp ${totalHutang.toLocaleString(
            "id-ID"
          )}`}
          icon={Wallet}
          color="blue"
        />
        <StatCard
          title="Aktif"
          value={`${hutangAktif.length}`}
          icon={Calendar}
          color="green"
        />
        <StatCard
          title="Jatuh Tempo"
          value={`${jatuhTempo}`}
          icon={AlertCircle}
          color="red"
        />
        <StatCard
          title="Lunas"
          value={`${lunas}`}
          icon={CheckCircle}
          color="gray"
        />
      </div>

      {/* TABLE */}
      <GlassCard className="space-y-4">
        <h3 className="font-bold text-lg">
          Daftar Hutang
        </h3>

        {loading && (
          <p className="text-sm text-gray-500">
            Memuat data hutang...
          </p>
        )}

        {!loading && data.length === 0 && (
          <EmptyState
            title="Tidak ada hutang"
            description="Semua kewajiban telah diselesaikan."
          />
        )}

        {!loading && data.length > 0 && (
          <div className="space-y-2">
            {/* HEADER */}
            <div className="grid grid-cols-[140px_1fr_1fr_160px_160px_140px_120px] px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 bg-gray-50 dark:bg-slate-800/60">
              <div>Tanggal</div>
              <div>Kreditur</div>
              <div>Kategori</div>
              <div className="text-right">
                Nilai Awal
              </div>
              <div className="text-right">
                Sisa Hutang
              </div>
              <div>Jatuh Tempo</div>
              <div>Status</div>
            </div>

            {/* ROWS */}
            {data.map((d) => (
              <div
                key={d.id}
                className="grid grid-cols-[140px_1fr_1fr_160px_160px_140px_120px] items-center px-3 py-3 rounded-xl border bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700"
              >
                <div className="text-sm">
                  {new Date(d.tanggal).toLocaleDateString("id-ID")}
                </div>
                <div className="font-medium">
                  {d.kreditur}
                </div>
                <div className="text-sm">
                  {d.kategori}
                </div>
                <div className="text-right font-semibold">
                  Rp{" "}
                  {d.nilai_awal.toLocaleString(
                    "id-ID"
                  )}
                </div>
                <div className="text-right font-semibold text-red-600">
                  Rp{" "}
                  {d.sisa_hutang.toLocaleString(
                    "id-ID"
                  )}
                </div>
                <div className="text-sm">
                  {d.jatuh_tempo}
                </div>
                <div>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      d.status === "AKTIF"
                        ? "bg-green-100 text-green-700"
                        : d.status === "JATUH_TEMPO"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {d.status === "AKTIF"
                      ? "Aktif"
                      : d.status === "JATUH_TEMPO"
                      ? "Jatuh Tempo"
                      : "Lunas"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
