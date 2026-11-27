//========================================================
// apps\web\app\dashboard\(company)\assets\laporan\page.tsx
//========================================================

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Boxes,
  Wrench,
  ArrowLeftRight,
  Trash2,
  BarChart3,
  Download,
  Eye,
  CalendarCheck,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";

/* ================= TYPES ================= */

type Asset = {
  id: string;
  nilai_perolehan: number;
};

type Mutasi = {
  id: string;
};

type Disposal = {
  id: string;
  nilai_sisa: number;
};

type ReportRow = {
  id: string;
  jenis: string;
  periode: string;
  total: number;
  status: string;
};

/* ================= PAGE ================= */

export default function LaporanAsetPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [mutasi, setMutasi] = useState<Mutasi[]>([]);
  const [disposals, setDisposals] = useState<Disposal[]>([]);
  const [loading, setLoading] = useState(true);

  /* ================= LOAD ================= */

  useEffect(() => {
    async function load() {
      try {
        const [a, m, d] = await Promise.all([
          axios.get("/assets/company-assets"),
          axios.get("/assets/location-history"),
          axios.get("/assets/disposals"),
        ]);

        setAssets(a.data?.data || a.data || []);
        setMutasi(m.data?.data || m.data || []);
        setDisposals(d.data?.data || d.data || []);
      } catch (err) {
        console.error("Load laporan error:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  /* ================= SUMMARY ================= */

  const summary = useMemo(() => {
    const totalAset = assets.length;
    const totalMutasi = mutasi.length;
    const totalDisposal = disposals.length;

    const nilaiAset = assets.reduce(
      (acc, a) => acc + Number(a.nilai_perolehan || 0),
      0
    );

    return {
      totalAset,
      totalMutasi,
      totalDisposal,
      nilaiAset,
    };
  }, [assets, mutasi, disposals]);

  /* ================= REPORT LIST ================= */

  const reports: ReportRow[] = useMemo(() => {
    const now = new Date();
    const bulan = now.toLocaleString("id-ID", { month: "short" });
    const tahun = now.getFullYear();

    return [
      {
        id: "1",
        jenis: "Laporan Aset",
        periode: `${bulan} ${tahun}`,
        total: summary.totalAset,
        status: "ready",
      },
      {
        id: "2",
        jenis: "Laporan Mutasi",
        periode: `${bulan} ${tahun}`,
        total: summary.totalMutasi,
        status: "ready",
      },
      {
        id: "3",
        jenis: "Laporan Disposal",
        periode: `${bulan} ${tahun}`,
        total: summary.totalDisposal,
        status: "ready",
      },
    ];
  }, [summary]);

  /* ================= EXPORT ================= */

  const handleExport = () => {
    alert("Export PDF (next step backend)");
  };

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Laporan Aset & Fasilitas"
        subtitle="Rekapitulasi aset, mutasi, dan disposal"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Aset" value={summary.totalAset} />
        <SummaryCard icon={ArrowLeftRight} label="Mutasi" value={summary.totalMutasi} accent="blue" />
        <SummaryCard icon={Trash2} label="Disposal" value={summary.totalDisposal} accent="red" />
        <SummaryCard
          icon={BarChart3}
          label="Nilai Aset"
          value={`Rp ${summary.nilaiAset.toLocaleString("id-ID")}`}
          accent="emerald"
        />
        <SummaryCard icon={FileText} label="Total Laporan" value={reports.length} accent="indigo" />
      </div>

      {/* ================= HEADER ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold ml-5">
          Generate & Export Laporan
        </h2>

        <div className="flex gap-2">
          <ActionButton icon={CalendarCheck} variant="secondary">
            Bulan Ini
          </ActionButton>

          <ActionButton icon={CalendarCheck} variant="secondary">
            Tahun Ini
          </ActionButton>

          <ActionButton icon={Download} variant="secondary" onClick={handleExport}>
            Export PDF
          </ActionButton>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <GlassCard className="overflow-x-auto p-0">

        {loading ? (
          <div className="p-6 text-sm text-gray-500">
            Memuat laporan...
          </div>
        ) : reports.length === 0 ? (
          <EmptyState title="Belum ada laporan" />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100/70 dark:bg-white/10">
              <tr>
                <Th>No</Th>
                <Th>Jenis Laporan</Th>
                <Th>Periode</Th>
                <Th>Total Data</Th>
                <Th>Status</Th>
                <Th align="right">Aksi</Th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200/50 dark:divide-white/10">
              {reports.map((r, i) => (
                <tr key={r.id} className="hover:bg-gray-50/60 dark:hover:bg-white/10">

                  <Td>{i + 1}</Td>
                  <Td>{r.jenis}</Td>
                  <Td>{r.periode}</Td>
                  <Td>{r.total}</Td>

                  <Td>
                    <Badge status={r.status} />
                  </Td>

                  <Td align="right">
                    <Link href="#">
                      <ActionButton
                        icon={Eye}
                        variant="ghost"
                        size="sm"
                        className="!p-2"
                      />
                    </Link>
                  </Td>

                </tr>
              ))}
            </tbody>
          </table>
        )}

      </GlassCard>
    </div>
  );
}

/* ================= HELPERS ================= */

function Th({ children, align = "left" }: any) {
  return <th className={`px-4 py-3 font-semibold ${align === "right" ? "text-right" : ""}`}>{children}</th>;
}

function Td({ children, align = "left" }: any) {
  return <td className={`px-4 py-3 ${align === "right" ? "text-right" : ""}`}>{children}</td>;
}

function Badge({ status }: any) {
  const map: any = {
    ready: "bg-emerald-100 text-emerald-700",
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${map[status]}`}>
      Siap
    </span>
  );
}