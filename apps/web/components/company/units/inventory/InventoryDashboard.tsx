//============================================================================
// D:\aruna\apps\web\components\company\units\inventory\InventoryDashboard.tsx
//============================================================================

"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";

import PageHeader from "@/components/ui/common/PageHeader";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatCard from "@/components/ui/cards/StatCard";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionBar from "@/components/ui/common/ActionBar";
import QuickAction from "@/components/ui/buttons/QuickAction";
import LineChartSoft from "@/components/ui/charts/LineChartSoft";
import BarChartUsage from "@/components/ui/charts/BarChartUsage";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import SelectPremium from "@/components/ui/forms/SelectPremium";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import { ArrowLeft } from "lucide-react";

export default function InventoryDashboard() {
  const params = useParams();
  const unitId = params?.unitId as string;

  /* ================= FILTER ================= */
  const [range, setRange] = useState("30d");
  const [warehouse, setWarehouse] = useState<string>("");

  /* ================= MOCK DATA ================= */
  const stats = {
    totalProduct: 1248,
    totalVariant: 3912,
    lowStock: 18,
    movement: "+124 / -97",
    inventoryValue: 284500000,
  };

  const criticalItems = [
    { name: "Kertas A3 260gsm", stock: 2 },
    { name: "Tinta Hitam Epson", stock: 1 },
    { name: "Sticker Vinyl", stock: 3 },
  ];

  const activities = [
    { text: "Stock In 50 pcs Kertas A4", time: "2 jam lalu" },
    { text: "Stock Out 10 pcs Tinta", time: "3 jam lalu" },
  ];

  const fastMoving = ["Banner", "Stiker", "Brosur"];
  const slowMoving = ["Plakat", "Neon Box"];

  const inventoryValueFormatted = useMemo(
    () => `Rp ${stats.inventoryValue.toLocaleString("id-ID")}`,
    [stats.inventoryValue]
  );

  return (
    <div className="space-y-6">

      {/* ================= HEADER ================= */}
      <PageHeader
        title="Inventory Control Center"
        subtitle="Real-time monitoring & decision dashboard"
        className="mt-3"         
      />

      {/* ================= CORE STATS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        <StatCard title="Total Produk" value={stats.totalProduct} />
        <StatCard title="Total Varian" value={stats.totalVariant} />
        <StatCard title="Pergerakan" value={stats.movement} />
        <StatCard title="Nilai Inventory" value={inventoryValueFormatted} />
      </div>

      {/* ================= QUICK ACTION ================= */}
      <ActionBar layout="custom">
        <div className="flex w-full items-start justify-between gap-3 flex-wrap md:flex-nowrap">
          
          {/* LEFT */}
          <div className="flex flex-wrap gap-2">
            <QuickAction label="Stock In" href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-in`} />
            <QuickAction label="Stock Out" href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-out`} />
            <QuickAction label="Adjustment" href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-adjustment`} />
            <QuickAction label="Opname" href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-opname`} />
            <QuickAction label="Import" href={`/dashboard/${unitId}/jasa-produksi/inventory/stock-import`} />
          </div>

          {/* RIGHT */}
          <div className="flex gap-3 ml-auto w-full md:w-auto">
            
            <div className="flex-1 md:w-[180px]">
              <SelectPremium
                value={range}
                onChange={(v) => setRange(v)}
                options={[
                  { label: "7 Hari", value: "7d" },
                  { label: "30 Hari", value: "30d" },
                  { label: "90 Hari", value: "90d" },
                ]}
              />
            </div>

            <div className="flex-[2] md:w-[320px]">
              <SelectPremium
                value={warehouse}
                onChange={(v) => setWarehouse(v)}
                options={[]}
                placeholder="Semua Gudang"
              />
            </div>

          </div>
        </div>
      </ActionBar>

      {/* ================= CRITICAL & ACTIVITY ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GlassCard>
          <SectionTitle title="⚠️ Stok Kritis" subtitle="Perlu segera restock" />
          {criticalItems.length === 0 ? (
            <EmptyState title="Aman" description="Tidak ada stok kritis" />
          ) : (
            <div className="space-y-2">
              {criticalItems.map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.name}</span>
                  <span className="text-red-500 font-semibold">{item.stock}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <SectionTitle title="Aktivitas Terbaru" subtitle="Pergerakan stok terakhir" />
          <div className="space-y-2 text-sm">
            {activities.map((a, i) => (
              <div key={i} className="flex justify-between">
                <span>{a.text}</span>
                <span className="text-slate-400">{a.time}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* ================= ANALYTICS ================= */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GlassCard>
          <SectionTitle title="Pergerakan Stok" subtitle="Trend masuk & keluar" />
          <LineChartSoft />
        </GlassCard>

        <GlassCard>
          <SectionTitle title="Top Produk" subtitle="Pergerakan tertinggi" />
          <BarChartUsage data={[]} />
        </GlassCard>
      </div>

      {/* ================= INTELLIGENCE ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SummaryCard label="Fast Moving" value={fastMoving.join(", ")} />
        <SummaryCard label="Slow Moving" value={slowMoving.join(", ")} />
      </div>

      {/* ================= CTA ================= */}
      <ActionBar align="right">
        <ActionButton variant="primary">Generate Report</ActionButton>
      </ActionBar>
    </div>
  );
}