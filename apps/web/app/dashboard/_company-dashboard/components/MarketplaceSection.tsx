import { CalendarDays, CircleAlert, CircleDollarSign, Clock3, ReceiptText, ShoppingBag } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RevenueChart from "@/components/ui/charts/RevenueChart";
import StatCard from "@/components/ui/cards/StatCard";
import MarketplaceOrderStatusDonut from "@/workspace/components/MarketplaceOrderStatusDonut";

import type { CompanyDashboardSummary } from "../types/company-dashboard.types";
import {
  formatCompanyDashboardCount,
  formatCompanyDashboardCurrency,
} from "../utils/company-dashboard.format";

type MarketplaceSectionProps = {
  summary: CompanyDashboardSummary;
  loading: boolean;
};

export default function MarketplaceSection({ summary, loading }: MarketplaceSectionProps) {
  return (
    <section aria-label="Kinerja Marketplace company" className="space-y-5 border-t border-[var(--border-soft)] pt-7">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[var(--primary)]">
          Online · Marketplace
        </p>
        <h2 className="mt-2 text-xl font-black tracking-tight">Data Transaksi Online</h2>
        <p className="mt-1 text-sm font-semibold text-[var(--fg)]">Penjualan Marketplace</p>
        <p className="mt-1 text-sm text-[var(--text-soft)]">
          Ringkasan pesanan dari unit yang dapat diakses. Pembayaran menghitung pesanan berstatus PAID dan termasuk ongkir.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard title="Semua Pesanan" value={loading ? "—" : formatCompanyDashboardCount(summary.marketplace.orderCount)} icon={<ShoppingBag />} variant="neutral" size="md" />
        <StatCard title="Pesanan Hari Ini" value={loading ? "—" : formatCompanyDashboardCount(summary.marketplace.todayOrderCount)} icon={<CalendarDays />} variant="info" size="md" />
        <StatCard title="Pesanan Dibayar" value={loading ? "—" : formatCompanyDashboardCount(summary.marketplace.paidOrderCount)} icon={<ReceiptText />} variant="success" size="md" />
        <StatCard title="Total Pembayaran" value={loading ? "—" : formatCompanyDashboardCurrency(summary.marketplace.paidOrderTotal)} icon={<CircleDollarSign />} variant="neutral" size="md" />
        <StatCard title="Menunggu Pembayaran" value={loading ? "—" : formatCompanyDashboardCount(summary.marketplace.pendingPaymentCount)} icon={<Clock3 />} variant="warning" size="md" />
        <StatCard title="Dibatalkan / Ditolak" value={loading ? "—" : formatCompanyDashboardCount(summary.marketplace.cancelledOrderCount)} icon={<CircleAlert />} variant="danger" size="md" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {loading ? (
          <>
            <GlassCard className="h-[300px] animate-pulse bg-[var(--surface-soft)]" />
            <GlassCard className="h-[300px] animate-pulse bg-[var(--surface-soft)]" />
          </>
        ) : (
          <>
            <RevenueChart
              data={summary.marketplace.revenueTrend.map(({ label, value }) => ({ label, value }))}
              title="Nilai Pesanan Dibayar"
              description="7 hari terakhir berdasarkan tanggal order; hanya pesanan PAID, termasuk ongkir."
              currency
              unitLabel="Hari"
            />
            <MarketplaceOrderStatusDonut summary={summary.marketplace} />
          </>
        )}
      </div>
    </section>
  );
}
