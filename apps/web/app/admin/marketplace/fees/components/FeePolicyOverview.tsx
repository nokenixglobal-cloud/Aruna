//====================================================================
//apps\web\app\admin\marketplace\fees\components\FeePolicyOverview.tsx
//====================================================================

"use client";

import { BadgePercent, Info, ShieldCheck, ShoppingBag } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatCard from "@/components/ui/cards/StatCard";
import FeeSimulationTable from "./FeeSimulationTable";
import type { FeeSettings } from "../types/marketplace-fees.types";
import { FEE_METHODS, formatMoney } from "../types/marketplace-fees.types";

export default function FeePolicyOverview({ settings }: { settings: FeeSettings }) {
  const method = FEE_METHODS.find((item) => item.value === settings.calculation_method);
  return <div className="space-y-5">
    <GlassCard className="space-y-5 p-5 sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--brand-primary)]">Kebijakan biaya admin</p>
          <h2 className="mt-1 text-xl font-bold">{settings.is_enabled ? "Kebijakan aktif" : "Kebijakan nonaktif"}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--text-soft)]">Biaya dibebankan kepada penjual dari subtotal produk setelah diskon. Ongkos kirim tidak dihitung.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 text-xs font-semibold">
          <ShieldCheck size={15} />{settings.is_enabled ? "Aktif" : "Nonaktif"}
        </span>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-4 text-sm leading-6 text-[var(--text-soft)]">
        <Info size={17} className="mt-0.5 shrink-0 text-amber-600" />
          <p>Checkout menghitung biaya ini dari subtotal produk setelah diskon. Biaya dicatat pada order dan ditanggung penjual, sehingga tidak menambah tagihan pembeli.</p>
      </div>
    </GlassCard>
    <div className="grid gap-4 md:grid-cols-2">
      <StatCard title="Metode perhitungan" value={method?.title ?? "Belum dipilih"}
        note={settings.calculation_method === "PERCENTAGE" ? Number(settings.percentage_rate) + "% dari subtotal"
        : settings.calculation_method === "FIXED" ? formatMoney(Number(settings.fixed_amount) || 0) + " per pesanan penjual"
        : Number(settings.percentage_rate) + "% + " + formatMoney(Number(settings.fixed_amount) || 0) + " per pesanan"}
        icon={<IconWrapper icon={BadgePercent} variant="info" size={18} className="h-auto w-auto rounded-none bg-transparent p-0" />} variant="info" size="sm" className="p-4 pl-5" />
      <StatCard title="Pihak yang membayar" value="Penjual" note="Biaya dihitung tanpa ongkos kirim."
        icon={<IconWrapper icon={ShoppingBag} variant="secondary" size={18} className="h-auto w-auto rounded-none bg-transparent p-0" />} variant="governance" size="sm" className="p-4 pl-5" />
    </div>
    <FeeSimulationTable settings={settings} />
  </div>;
}
