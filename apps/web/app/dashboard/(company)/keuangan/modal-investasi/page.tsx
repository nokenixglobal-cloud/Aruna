//==================================================================
// apps\web\app\dashboard\(company)\keuangan\modal-investasi\page.tsx
//==================================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Landmark, TrendingUp, Wallet, Plus } from "lucide-react";
import Link from "next/link";

import axios from "@/lib/axios";
import { useDashboardData } from "@/app/dashboard/DashboardDataContext";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";
import ActionButton from "@/components/ui/buttons/ActionButton";

/* ================= TYPES ================= */

type EquityItem = {
  id: string;
  party_name?: string;
  party_type?: "OWNER" | "INVESTOR" | "ANGGOTA";
  source_type:
    | "OPENING_CAPITAL"
    | "CAPITAL_ADDITION"
    | "IURAN_POKOK"
    | "IURAN_WAJIB"
    | "IURAN_SUKARELA";
  amount_in: number;
  transaction_date: string;
  description?: string;
};

/* ================= PAGE ================= */

export default function ModalInvestasiPage() {
  const router = useRouter();
  const { company } = useDashboardData();

  const isKoperasi =
    company?.company_type?.toLowerCase() === "koperasi";

  const [data, setData] = useState<EquityItem[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH ================= */

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await axios.get(
          "/company/accounting/equity-transactions"
        );

        if (!mounted) return;

        const rows: EquityItem[] = Array.isArray(res.data)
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

  // MODAL AWAL (1x)
  const totalModalAwal = useMemo(
    () =>
      data
        .filter((d) => d.source_type === "OPENING_CAPITAL")
        .reduce((s, i) => s + Number(i.amount_in || 0), 0),
    [data]
  );

  // NON KOPERASI → INVESTASI / TAMBAHAN MODAL
  const totalInvestasi = useMemo(
    () =>
      data
        .filter((d) => d.source_type === "CAPITAL_ADDITION")
        .reduce((s, i) => s + Number(i.amount_in || 0), 0),
    [data]
  );

  // KOPERASI → MODAL INTI
  const totalSimpananPokok = useMemo(
    () =>
      data
        .filter((d) => d.source_type === "IURAN_POKOK")
        .reduce((s, i) => s + Number(i.amount_in || 0), 0),
    [data]
  );

  const totalSimpananWajib = useMemo(
    () =>
      data
        .filter((d) => d.source_type === "IURAN_WAJIB")
        .reduce((s, i) => s + Number(i.amount_in || 0), 0),
    [data]
  );

  const totalKeseluruhan = isKoperasi
    ? totalSimpananPokok + totalSimpananWajib
    : totalModalAwal + totalInvestasi;

  const koperasiTable = useMemo(() => {
    const map: Record<
      string,
      {
        name: string;
        pokok: number;
        wajib: number;
      }
    > = {};

    data.forEach((d) => {
      const key = d.party_name || "Anggota";
      if (!map[key]) {
        map[key] = { name: key, pokok: 0, wajib: 0 };
      }

      if (d.source_type === "IURAN_POKOK") {
        map[key].pokok += Number(d.amount_in || 0);
      }

      if (d.source_type === "IURAN_WAJIB") {
        map[key].wajib += Number(d.amount_in || 0);
      }
    });

    return Object.values(map);
  }, [data]);

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title={
          isKoperasi
            ? "Modal Koperasi"
            : "Modal & Investasi"
        }
        subtitle={
          isKoperasi
            ? "Rekapitulasi modal inti koperasi"
            : "Pencatatan modal awal dan investasi perusahaan"
        }
        icon={<Landmark size={24} />}
        className="mt-8"
        actions={
<Link
  href={
    isKoperasi
      ? "/dashboard/anggota-shu/simpanan"
      : "/dashboard/keuangan/modal-investasi/tambah"
  }
>
  <ActionButton
    label={
      isKoperasi
        ? "Kelola Simpanan Anggota"
        : "Tambah Modal / Investasi"
    }
    icon={<Plus size={20} />}
    variant="secondary"
  />
</Link>

        }
      />

      {/* ================= SUMMARY ================= */}
      {isKoperasi ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SummaryCard
            title="Total Simpanan Pokok"
            value={`Rp ${totalSimpananPokok.toLocaleString("id-ID")}`}
            icon={Wallet}
          />
          <SummaryCard
            title="Total Simpanan Wajib"
            value={`Rp ${totalSimpananWajib.toLocaleString("id-ID")}`}
            icon={TrendingUp}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SummaryCard
            title="Modal Awal Perusahaan"
            value={`Rp ${totalModalAwal.toLocaleString("id-ID")}`}
            icon={Wallet}
          />
          <SummaryCard
            title="Total Investasi"
            value={`Rp ${totalInvestasi.toLocaleString("id-ID")}`}
            icon={TrendingUp}
          />
          <SummaryCard
            title="Total Keseluruhan"
            value={`Rp ${totalKeseluruhan.toLocaleString("id-ID")}`}
            icon={Landmark}
          />
        </div>
      )}

      {loading && (
        <p className="text-sm text-gray-500">
          Memuat data ekuitas...
        </p>
      )}

      {!loading && data.length === 0 && (
        <EmptyState
          title="Belum ada data"
          description="Data akan muncul setelah ada transaksi."
        />
      )}

{isKoperasi && !loading && koperasiTable.length > 0 && (
  <GlassCard>
    <h3 className="font-semibold text-lg mb-4">
      Rekap Simpanan Anggota
    </h3>

    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="border-b">
          <tr className="text-left text-gray-500">
            <th className="py-2">Anggota</th>
            <th className="py-2 text-right">Simpanan Pokok</th>
            <th className="py-2 text-right">Simpanan Wajib</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {koperasiTable.map((row) => (
            <tr key={row.name} className="border-b last:border-0">
              <td className="py-2 font-medium">{row.name}</td>
              <td className="py-2 text-right">
                Rp {row.pokok.toLocaleString("id-ID")}
              </td>
              <td className="py-2 text-right">
                Rp {row.wajib.toLocaleString("id-ID")}
              </td>
              <td className="py-2 text-right font-semibold">
                Rp {(row.pokok + row.wajib).toLocaleString("id-ID")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </GlassCard>
)}

      {/* ================= LIST (NON KOPERASI SAJA) ================= */}
      {!isKoperasi && (
        <div className="space-y-4">
          {data.map((item) => (
            <GlassCard key={item.id}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">
                    {item.party_name || "Pemilik / Investor"}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {item.source_type === "OPENING_CAPITAL"
                      ? "Modal Awal"
                      : "Investasi"}
                    {" • "}
                    {new Date(item.transaction_date).toLocaleDateString(
                      "id-ID"
                    )}
                  </p>

                  {item.description && (
                    <p className="text-sm mt-1">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="text-right font-bold text-lg">
                  Rp{" "}
                  {Number(item.amount_in || 0).toLocaleString(
                    "id-ID"
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
