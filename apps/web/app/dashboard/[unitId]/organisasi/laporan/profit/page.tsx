//=================================================================================
// D:\aruna\apps\web\app\dashboard\[unitId]\organisasi\laporan\profit\page.tsx
//=================================================================================

"use client";

import { useParams, useRouter } from "next/navigation";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ShoppingCart,
  FileBarChart,
  ArrowLeft,
} from "lucide-react";

import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StatusPill from "@/components/ui/common/StatusPill";
import ActionButton from "@/components/ui/buttons/ActionButton";

export default function LaporanProfitPage() {
  const router = useRouter();   
  const params = useParams();
  const unitId = params?.unitId as string;

  if (!unitId) return null;

  const rows = [
    {
      unit: "Broiler",
      omzet: "Rp 286 Jt",
      biaya: "Rp 214 Jt",
      profit: "Rp 72 Jt",
      status: "Top Margin",
    },
    {
      unit: "Layer",
      omzet: "Rp 128 Jt",
      biaya: "Rp 94 Jt",
      profit: "Rp 34 Jt",
      status: "Stabil",
    },
    {
      unit: "Dairy",
      omzet: "Rp 72 Jt",
      biaya: "Rp 60 Jt",
      profit: "Rp 12 Jt",
      status: "Tumbuh",
    },
  ];

  return (
    <div className="px-2 pb-24 space-y-6">
      <PageHeader
        title="Laporan Profit"
        subtitle="Analisa omzet, biaya, margin, dan profit seluruh unit usaha"
        icon={<Wallet size={24} />}
        gradient
        className="mt-3"
        actions={
          <ActionButton
            variant="outline"
            icon={ArrowLeft}
            onClick={() => router.back()}
          >
            Kembali
          </ActionButton>
        }
      /> 

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <SummaryCard icon={Wallet} label="Profit Bulan Ini" value="Rp 118 Jt" />
        <SummaryCard icon={TrendingUp} label="Margin Bersih" value="24.2%" />
        <SummaryCard icon={ShoppingCart} label="Biaya Pakan" value="62%" />
        <SummaryCard icon={PiggyBank} label="Cash Surplus" value="Rp 46 Jt" />
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <GlassCard className="p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-sm">Ringkasan Finansial</h3>
            <StatusPill label="Live Report" color="green" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Omzet Total</div>
              <div className="text-xl font-bold mt-1">Rp 486 Jt</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Biaya Operasional</div>
              <div className="text-xl font-bold mt-1">Rp 368 Jt</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">ROI Estimasi</div>
              <div className="text-xl font-bold mt-1">18%</div>
            </div>

            <div className="rounded-2xl border p-4">
              <div className="text-xs text-gray-500">Trend Bulanan</div>
              <div className="text-xl font-bold mt-1">Naik</div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 space-y-4">
          <h3 className="font-semibold text-sm">Insight Profit</h3>

          <div className="rounded-2xl border p-4 flex gap-3">
            <TrendingUp size={18} />
            <p className="text-sm">
              Profit naik 14% dibanding bulan lalu.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <TrendingDown size={18} />
            <p className="text-sm">
              Beban pakan masih biaya terbesar.
            </p>
          </div>

          <div className="rounded-2xl border p-4 flex gap-3">
            <FileBarChart size={18} />
            <p className="text-sm">
              Unit Broiler memberi margin tertinggi.
            </p>
          </div>
        </GlassCard>
      </div>

      {/* Table */}
      <GlassCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Profit Per Unit</h3>
          <StatusPill label="Updated" color="blue" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3">Unit</th>
                <th className="text-left py-3">Omzet</th>
                <th className="text-left py-3">Biaya</th>
                <th className="text-left py-3">Profit</th>
                <th className="text-left py-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-3 font-medium">{row.unit}</td>
                  <td className="py-3">{row.omzet}</td>
                  <td className="py-3">{row.biaya}</td>
                  <td className="py-3 font-semibold">{row.profit}</td>
                  <td className="py-3">
                    <StatusPill
                      label={row.status}
                      color={
                        row.status === "Top Margin"
                          ? "green"
                          : row.status === "Stabil"
                          ? "blue"
                          : "yellow"
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}