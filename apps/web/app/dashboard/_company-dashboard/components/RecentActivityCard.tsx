import { ReceiptText, ShoppingBag } from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";

import type { CompanyDashboardSummary } from "../types/company-dashboard.types";
import { formatCompanyDashboardActivityTime } from "../utils/company-dashboard.format";

type RecentActivityCardProps = {
  summary: CompanyDashboardSummary;
  loading: boolean;
};

export default function RecentActivityCard({ summary, loading }: RecentActivityCardProps) {
  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[var(--primary)]">
            Live activity
          </p>
          <h2 className="mt-1 text-lg font-bold">Aktivitas transaksi terbaru</h2>
          <p className="mt-1 text-xs text-[var(--text-soft)]">
            Aktivitas transaksi dari modul yang tersedia untuk akun ini.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Terbaru
        </span>
      </div>

      {loading ? (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-14 animate-pulse rounded-xl bg-[var(--surface-soft)]" />
          ))}
        </div>
      ) : summary.activities.length ? (
        <div className="mt-4 divide-y divide-[var(--border-soft)]">
          {summary.activities.slice(0, 6).map((activity) => (
            <div key={activity.id} className="flex items-center gap-3 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)]/10 text-[var(--primary)]">
                {activity.type === "MARKETPLACE_ORDER" ? <ShoppingBag size={16} /> : <ReceiptText size={16} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{activity.title}</p>
                <p className="mt-0.5 truncate text-xs text-[var(--text-soft)]">
                  {activity.description || "Transaksi penjualan"}
                </p>
              </div>
              <time className="shrink-0 text-right text-[11px] text-[var(--text-soft)]">
                {formatCompanyDashboardActivityTime(activity.time)}
              </time>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-[var(--border-soft)] px-4 py-8 text-center text-sm text-[var(--text-soft)]">
          Belum ada aktivitas transaksi.
        </div>
      )}
    </GlassCard>
  );
}
