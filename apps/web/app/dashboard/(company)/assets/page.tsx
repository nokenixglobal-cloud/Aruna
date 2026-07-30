//================================================
// apps\web\app\dashboard\(company)\assets\page.tsx
//================================================

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Boxes,
  BarChart3,
  ArrowLeftRight,
  Trash2,
} from "lucide-react";

import axios from "@/lib/axios";

import PageHeader from "@/components/ui/common/PageHeader";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import GlassCard from "@/components/ui/cards/GlassCard";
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
};

/* ================= PAGE ================= */

export default function AssetsDashboardPage() {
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
        console.error("Dashboard assets error:", err);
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

  /* ================= UI ================= */

  return (
    <div className="px-2 pb-24 space-y-6">

      <PageHeader
        title="Dashboard Aset"
        subtitle="Ringkasan performa aset perusahaan"
        className="mt-8"
      />

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-4 gap-4 mt-6">
        <SummaryCard icon={Boxes} label="Total Aset" value={summary.totalAset} />
        <SummaryCard icon={ArrowLeftRight} label="Mutasi" value={summary.totalMutasi} accent="blue" />
        <SummaryCard icon={Trash2} label="Disposal" value={summary.totalDisposal} accent="red" />
        <SummaryCard
          icon={BarChart3}
          label="Nilai Aset"
          value={`Rp ${summary.nilaiAset.toLocaleString("id-ID")}`}
          accent="emerald"
        />
      </div>

      {/* ================= MAIN GRID ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* ================= LEFT ================= */}
        <div className="xl:col-span-2 space-y-6">

          {/* ================= CHART PLACEHOLDER ================= */}
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Grafik Nilai Aset
            </h3>

            <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
              Chart akan ditampilkan di sini
            </div>
          </GlassCard>

          {/* ================= RECENT ACTIVITY ================= */}
          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Aktivitas Terbaru
            </h3>

            {loading ? (
              <div className="text-sm text-gray-500">Memuat aktivitas...</div>
            ) : (
              <div className="space-y-3 text-sm">

                {mutasi.slice(0, 3).map((m, i) => (
                  <ActivityItem key={i} label="Mutasi Aset" />
                ))}

                {disposals.slice(0, 3).map((d, i) => (
                  <ActivityItem key={i} label="Disposal Aset" />
                ))}

                {assets.slice(0, 2).map((a, i) => (
                  <ActivityItem key={i} label="Aset Baru" />
                ))}

                {assets.length === 0 && (
                  <EmptyState title="Belum ada aktivitas" />
                )}

              </div>
            )}
          </GlassCard>

        </div>

        {/* ================= RIGHT ================= */}
        <div className="space-y-6">

          <GlassCard className="p-6">
            <h3 className="text-sm font-semibold mb-4 text-gray-700 dark:text-gray-300">
              Insight Cepat
            </h3>

            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">

              <InsightItem
                label="Aset Aktif"
                value={summary.totalAset}
              />

              <InsightItem
                label="Mutasi Bulan Ini"
                value={summary.totalMutasi}
              />

              <InsightItem
                label="Disposal"
                value={summary.totalDisposal}
              />

            </div>
          </GlassCard>

        </div>

      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

function ActivityItem({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition">
      <span>{label}</span>
      <span className="text-xs text-gray-400">Baru</span>
    </div>
  );
}

function InsightItem({ label, value }: any) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}