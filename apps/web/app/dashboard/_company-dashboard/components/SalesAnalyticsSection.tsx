import GlassCard from "@/components/ui/cards/GlassCard";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import ProfitMarginChart from "@/components/financial/ProfitMarginChart";
import ReceivableOverview from "@/components/financial/ReceivableOverview";

import type { DashboardUnit } from "@/app/dashboard/_core/types";
import type { CompanyDashboardSummary } from "../types/company-dashboard.types";
import UnitListCard from "./UnitListCard";

type SalesAnalyticsSectionProps = {
  summary: CompanyDashboardSummary;
  units: DashboardUnit[];
  loading: boolean;
  contextLoading: boolean;
};

export default function SalesAnalyticsSection({
  summary,
  units,
  loading,
  contextLoading,
}: SalesAnalyticsSectionProps) {
  const hasSales = summary.context.capabilities.sales;

  return (
    <>
      <section
        aria-label="Ringkasan unit dan penjualan"
        className={hasSales
          ? "grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]"
          : "grid grid-cols-1 gap-5"}
      >
        {hasSales && (
          <div className="min-w-0 overflow-hidden rounded-[26px]">
            {loading ? (
              <GlassCard className="p-5 sm:p-7">
                <div className="animate-pulse">
                  <div className="h-5 w-44 rounded bg-[var(--surface-soft)]" />
                  <div className="mt-2 h-3 w-64 max-w-full rounded bg-[var(--surface-soft)]" />
                  <div className="mt-8 h-56 rounded-2xl bg-[var(--surface-soft)]" />
                </div>
              </GlassCard>
            ) : (
              <RevenueChart
                data={summary.revenueTrend.map(({ label, value }) => ({ label, value }))}
                title="Performa penjualan"
                description="Tren penjualan offline dari unit yang dapat diakses selama 7 hari terakhir."
                currency
                unitLabel="Hari"
              />
            )}
          </div>
        )}
        <UnitListCard units={units} loading={contextLoading} />
      </section>

      {hasSales && (
        <section aria-label="Profit dan piutang" className="grid gap-5 xl:grid-cols-2">
          {loading ? (
            <>
              <GlassCard className="h-[280px] animate-pulse bg-[var(--surface-soft)]" />
              <GlassCard className="h-[280px] animate-pulse bg-[var(--surface-soft)]" />
            </>
          ) : (
            <>
              <ProfitMarginChart data={summary.profit} description="Profit dan margin penjualan offline dari seluruh unit usaha." />
              <ReceivableOverview data={summary.receivable} description="Posisi pembayaran dan piutang transaksi offline." />
            </>
          )}
        </section>
      )}
    </>
  );
}
