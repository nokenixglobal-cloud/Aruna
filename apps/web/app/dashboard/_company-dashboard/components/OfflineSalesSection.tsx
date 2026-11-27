import { Activity, Clock3, ReceiptText, TrendingUp } from "lucide-react";

import StatCard from "@/components/ui/cards/StatCard";

import type { CompanyDashboardMetricValue } from "../types/company-dashboard.types";
import {
  formatCompanyDashboardCount,
  formatCompanyDashboardCurrency,
} from "../utils/company-dashboard.format";

type OfflineSalesSectionProps = {
  loading: boolean;
  statById: Map<string, CompanyDashboardMetricValue>;
};

export default function OfflineSalesSection({ loading, statById }: OfflineSalesSectionProps) {
  return (
    <section aria-label="Kinerja offline company" className="space-y-4">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--text-soft)]">
          Offline · Dashboard
        </p>
        <h2 className="mb-3 mt-1 text-xl font-black tracking-tight">
          Data Transaksi Offline
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
          <StatCard title="Penjualan Offline Hari Ini" value={loading ? "—" : formatCompanyDashboardCurrency(statById.get("today_sales") ?? 0)} icon={<TrendingUp />} variant="success" size="lg" />
          <StatCard title="Transaksi Offline Hari Ini" value={loading ? "—" : formatCompanyDashboardCount(statById.get("today_transactions") ?? 0)} icon={<ReceiptText />} variant="info" size="lg" />
          <StatCard title="Total Penjualan Offline" value={loading ? "—" : formatCompanyDashboardCurrency(statById.get("total_sales") ?? 0)} icon={<Activity />} variant="neutral" size="lg" />
          <StatCard title="Total Transaksi Offline" value={loading ? "—" : formatCompanyDashboardCount(statById.get("total_transactions") ?? 0)} icon={<Clock3 />} variant="warning" size="lg" />
        </div>
      </div>
    </section>
  );
}
