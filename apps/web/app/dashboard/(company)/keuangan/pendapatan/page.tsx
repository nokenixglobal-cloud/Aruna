//=============================================================================
// D:\aruna\apps\web\app\dashboard\keuangan\pendapatan\page.tsx
//=============================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Wallet, TrendingUp } from "lucide-react";
import Link from "next/link";
import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type IncomeItem = {
  id: string;
  source_name?: string;
  category_type:
    | "OPERASIONAL"
    | "NON_OPERASIONAL"
    | "HIBAH";
  amount: number;
  transaction_date: string;
  description?: string;
};

/* ================= PAGE ================= */

export default function PendapatanPage() {
  const [data, setData] = useState<IncomeItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await axios.get("/company/accounting/income-records");
        if (!mounted) return;

        const rows: IncomeItem[] = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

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

  const totalOperasional = useMemo(
    () =>
      data
        .filter((d) => d.category_type === "OPERASIONAL")
        .reduce((s, i) => s + Number(i.amount || 0), 0),
    [data]
  );

  const totalNonOperasional = useMemo(
    () =>
      data
        .filter((d) => d.category_type === "NON_OPERASIONAL")
        .reduce((s, i) => s + Number(i.amount || 0), 0),
    [data]
  );

  const totalHibah = useMemo(
    () =>
      data
        .filter((d) => d.category_type === "HIBAH")
        .reduce((s, i) => s + Number(i.amount || 0), 0),
    [data]
  );

  const totalKeseluruhan =
    totalOperasional + totalNonOperasional + totalHibah;

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Pendapatan"
        subtitle="Pencatatan seluruh pendapatan perusahaan (operasional & non-operasional)"
        icon={<Wallet size={24} />}
        className="mt-8"
        actions={
          <Link href="/dashboard/keuangan/pendapatan/tambah">
            <ActionButton
              label="Tambah Pendapatan"
              icon={<Plus size={18} />}
              variant="secondary"
            />
          </Link>
        }
      />

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryCard
          title="Operasional"
          value={`Rp ${totalOperasional.toLocaleString("id-ID")}`}
          icon={TrendingUp}
        />
        <SummaryCard
          title="Non Operasional"
          value={`Rp ${totalNonOperasional.toLocaleString("id-ID")}`}
          icon={TrendingUp}
        />
        <SummaryCard
          title="Hibah"
          value={`Rp ${totalHibah.toLocaleString("id-ID")}`}
          icon={TrendingUp}
        />
        <SummaryCard
          title="Total Pendapatan"
          value={`Rp ${totalKeseluruhan.toLocaleString("id-ID")}`}
          icon={Wallet}
        />
      </div>

      {loading && (
        <p className="text-sm text-gray-500">
          Memuat data pendapatan...
        </p>
      )}

      {!loading && data.length === 0 && (
        <EmptyState
          title="Belum ada data"
          description="Pendapatan akan muncul di sini."
        />
      )}

      {/* LIST */}
      <div className="space-y-4">
        {data.map((item) => (
          <GlassCard key={item.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">
                  {item.source_name || "Sumber Pendapatan"}
                </h3>

                <p className="text-sm text-gray-500">
                  {item.category_type === "OPERASIONAL"
                    ? "Pendapatan Operasional"
                    : item.category_type === "HIBAH"
                    ? "Dana Hibah"
                    : "Pendapatan Non-Operasional"}
                  {" • "}
                  {new Date(
                    item.transaction_date
                  ).toLocaleDateString("id-ID")}
                </p>

                {item.description && (
                  <p className="text-sm mt-1">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="text-right font-bold text-lg">
                Rp{" "}
                {Number(item.amount || 0).toLocaleString(
                  "id-ID"
                )}
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
