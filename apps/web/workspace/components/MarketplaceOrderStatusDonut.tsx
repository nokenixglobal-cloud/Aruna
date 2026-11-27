//=============================================================
//apps\web\workspace\components\MarketplaceOrderStatusDonut.tsx
//=============================================================
"use client";

import { ShoppingBag } from "lucide-react";
import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";
import type { DashboardMarketplaceSummary } from "../services/workspace.service";

type Props = {
  summary: DashboardMarketplaceSummary;
};

const numberFormat = new Intl.NumberFormat("id-ID");

export default function MarketplaceOrderStatusDonut({ summary }: Props) {
  const { palette } = useTheme();
  const statuses = [
    { label: "Sudah dibayar", value: summary.paidOrderCount, color: palette.success },
    { label: "Menunggu pembayaran", value: summary.pendingPaymentCount, color: palette.warning },
    { label: "Dibatalkan / ditolak", value: summary.cancelledOrderCount, color: palette.danger },
    { label: "Status lainnya", value: summary.otherOrderCount, color: palette.accent },
  ];
  const total = statuses.reduce((sum, status) => sum + status.value, 0);
  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const segmentGap = 5;
  let offset = 0;

  return (
    <GlassCard className="group relative h-full overflow-hidden rounded-[28px] border border-[var(--border-soft)] bg-[var(--card)] p-5 shadow-sm transition-all duration-500 hover:shadow-xl sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-[0.10] blur-3xl transition-transform duration-700 group-hover:scale-110" style={{ background: palette.primary }} />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full opacity-[0.06] blur-3xl" style={{ background: palette.accent }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-70" style={{ background: `linear-gradient(90deg, transparent, ${palette.primary}, ${palette.accent}, transparent)` }} />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-soft)] bg-[var(--brand-primary-soft)] shadow-sm">
            <span aria-hidden="true" className="absolute inset-0 opacity-70" style={{ background: `linear-gradient(135deg, ${palette.primary}18, transparent 60%, ${palette.accent}10)` }} />
            <ShoppingBag className="relative z-10" size={21} strokeWidth={2} style={{ color: palette.primary }} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: palette.primary }}>Marketplace Intelligence</p>
            <h3 className="mt-1 truncate text-lg font-black tracking-tight text-[var(--fg)] sm:text-xl">Status Pesanan</h3>
            <p className="mt-1 text-xs text-[var(--text-soft)]">Komposisi seluruh pesanan Marketplace.</p>
          </div>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-[var(--border-soft)] bg-[var(--surface-soft)] px-3 py-1.5 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: total > 0 ? palette.success : palette.warning, boxShadow: `0 0 0 3px ${total > 0 ? palette.success : palette.warning}20` }} />
          <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">Total Pesanan</span>
          <span className="text-xs font-black tabular-nums text-[var(--fg)]">{numberFormat.format(summary.orderCount)}</span>
        </div>
      </div>

      <div className="relative mt-5 rounded-[24px] border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-5 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-28 w-28 rounded-full opacity-[0.08] blur-2xl" style={{ background: palette.primary }} />
        <div className="relative flex justify-center">
          <div className="h-[206px] w-[206px] drop-shadow-[0_12px_18px_rgba(15,23,42,0.12)]">
            <svg
              role="img"
              aria-label={`${numberFormat.format(summary.paidOrderCount)} dibayar, ${numberFormat.format(summary.pendingPaymentCount)} menunggu pembayaran, ${numberFormat.format(summary.cancelledOrderCount)} dibatalkan, ${numberFormat.format(summary.otherOrderCount)} status lainnya`}
              viewBox="0 0 220 220"
              className="h-full w-full -rotate-90 overflow-visible"
            >
              <circle cx="110" cy="110" r={radius} fill="none" stroke="var(--border-soft)" strokeWidth="24" />
              {total > 0 && statuses.filter((status) => status.value > 0).map((status) => {
                const segmentLength = (status.value / total) * circumference;
                const visibleLength = Math.max(0, segmentLength - segmentGap);
                const segment = (
                  <circle
                    key={status.label}
                    cx="110"
                    cy="110"
                    r={radius}
                    fill="none"
                    stroke={status.color}
                    strokeWidth="24"
                    strokeLinecap="round"
                    strokeDasharray={`${visibleLength} ${circumference - visibleLength}`}
                    strokeDashoffset={-offset}
                    className="transition-[stroke-dasharray,stroke-dashoffset] duration-700 ease-out"
                  />
                );
                offset += segmentLength;
                return segment;
              })}
            </svg>
          </div>
        </div>
        <p className="relative mt-3 text-center text-[10px] font-semibold text-[var(--text-soft)]">Proporsi pesanan menurut status pembayaran</p>
      </div>

      <div className="relative mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {statuses.map((status) => {
          const percentage = total > 0 ? Math.round((status.value / total) * 100) : 0;
          return (
            <div key={status.label} className="rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/80 p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: status.color, boxShadow: `0 0 0 3px color-mix(in srgb, ${status.color} 16%, transparent)` }} />
                <span className="min-w-0 flex-1 truncate text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--text-soft)]">{status.label}</span>
                <span className="text-[10px] font-bold tabular-nums" style={{ color: status.color }}>{percentage}%</span>
              </div>
              <div className="mt-2.5 flex items-end justify-between gap-3">
                <span className="text-2xl font-black leading-none tabular-nums text-[var(--fg)]">{numberFormat.format(status.value)}</span>
                <span className="mb-0.5 h-1.5 w-16 overflow-hidden rounded-full bg-[var(--surface-soft)]">
                  <span className="block h-full rounded-full transition-[width] duration-700" style={{ width: `${percentage}%`, background: status.color }} />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
