//=========================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\RFQOverviewPage.tsx
//=========================================================================
"use client";

import { useMemo } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import QuickAction from "@/components/ui/buttons/QuickAction";
import { useRFQOverview } from "./hooks/useRFQOverview";
import { getRFQOverviewMetrics } from "./utils/rfq-overview.utils";
import RFQOverviewHero from "./components/RFQOverviewHero";
import RFQOverviewStats from "./components/RFQOverviewStats";
import RFQOverviewStatusDonut from "./components/RFQOverviewStatusDonut";
import type { RFQOverviewPageProps } from "./types/rfq-overview.types";

export default function RFQOverviewPage({ mode }: RFQOverviewPageProps) {
  const { data, loading, error, refresh } = useRFQOverview(mode);
  const metrics = useMemo(() => getRFQOverviewMetrics(data), [data]);
  const modeLabel = mode === "COMPANY" ? "Company" : "Tenant";

  return (
    <main className="space-y-5 pb-10 text-[var(--fg)] sm:space-y-6">
      <RFQOverviewHero modeLabel={modeLabel} />

      {loading ? <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Memuat ringkasan RFQ">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-2xl border border-[var(--border-soft)] bg-[var(--surface-soft)]" />)}</section> : error ? <GlassCard className="!rounded-3xl !p-7" role="alert"><div className="flex flex-col items-center text-center"><AlertCircle className="text-amber-600" size={24} /><h2 className="mt-3 font-bold">Ringkasan RFQ belum dapat dimuat</h2><p className="mt-1 text-sm text-[var(--text-soft)]">{error}</p><QuickAction icon={RefreshCw} label="Coba lagi" onClick={refresh} size="sm" className="mt-4" /></div></GlassCard> : <>
        <RFQOverviewStats metrics={metrics} />
        <RFQOverviewStatusDonut metrics={metrics} />
        {data.warnings.length > 0 && <div role="status" className="flex items-start gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-800"><AlertCircle size={15} className="mt-0.5 shrink-0" /><span>Beberapa ringkasan belum tersedia: {data.warnings.join(" ")}</span></div>}
      </>}

      <p className="text-center text-[11px] text-[var(--text-soft)]">Data ringkasan mengikuti RFQ dan proses yang dapat diakses oleh {modeLabel.toLowerCase()} aktif.</p>
    </main>
  );
}
