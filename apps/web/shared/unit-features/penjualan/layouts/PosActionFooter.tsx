"use client";

//========================================================
// apps\web\shared\unit-features\penjualan\layouts\PosActionFooter.tsx
//========================================================

import {
  ArrowRight,
  FileText,
  Printer,
  ShieldCheck,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import { useTheme } from "@/components/ui/theme";
import { formatRupiah } from "../utils/currency";

/* =====================================================
   PROPS
===================================================== */

interface PosActionFooterProps {
  total: number;
  onPrint: () => void;
  onInvoice: () => void;
  onPay: () => void;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PosActionFooter({
  total,
  onPrint,
  onInvoice,
  onPay,
}: PosActionFooterProps) {
  const { palette } = useTheme();

  return (
    <StickyActionCard
      bottomClassName="bottom-3 sm:bottom-4"
      className="w-full"
      contentClassName="min-h-[68px] sm:min-h-[76px]"
      showInfo={false}
    >
      <div className="flex min-h-[68px] w-full items-center justify-between gap-3 sm:min-h-[76px] sm:gap-5">
        {/* =================================================
            LEFT — BRAND
        ================================================= */}

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div
            className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--brand-primary-soft)] bg-[var(--brand-primary-soft)] shadow-[0_4px_14px_rgba(0,0,0,0.04)]"
            style={{ color: palette.primary }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-xl bg-[var(--brand-primary)] opacity-10 blur-md"
            />

            <ShieldCheck
              className="relative z-10"
              size={14}
              strokeWidth={2.25}
            />
          </div>

          <div className="leading-none">
            <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--fg)]">
              KADIN Indonesia
            </p>

            <p className="mt-1 text-[8px] font-medium uppercase tracking-[0.1em] text-[var(--text-soft)]">
              Papua Barat Daya
            </p>
          </div>
        </div>

        {/* =================================================
            CENTER — TOTAL
        ================================================= */}

        <div className="flex min-w-0 flex-1 flex-col justify-center leading-none lg:items-center">
          <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--text-soft)]">
            Total Pembayaran
          </span>

          <span
            className="mt-1.5 truncate text-xl font-black tracking-tight sm:text-2xl"
            style={{ color: palette.primary }}
          >
            {formatRupiah(total)}
          </span>
        </div>

        {/* =================================================
            RIGHT — ACTIONS
        ================================================= */}

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 md:gap-2.5">
          {/* PRINT */}

          <ActionButton
            type="button"
            variant="ghost"
            size="sm"
            title="Cetak"
            aria-label="Cetak"
            onClick={onPrint}
            className="h-10 w-10 rounded-xl border border-transparent p-0 text-[var(--text-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary)] active:translate-y-0"
          >
            <Printer size={16} strokeWidth={2} />
          </ActionButton>

          {/* INVOICE */}

          <ActionButton
            type="button"
            variant="ghost"
            size="sm"
            title="Invoice"
            aria-label="Invoice"
            onClick={onInvoice}
            className="h-10 w-10 rounded-xl border border-transparent p-0 text-[var(--text-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-soft)] hover:bg-[var(--surface-soft)] hover:text-[var(--primary)] active:translate-y-0"
          >
            <FileText size={16} strokeWidth={2} />
          </ActionButton>

          {/* PRIMARY CTA */}

          <ActionButton
            type="button"
            onClick={onPay}
            aria-label="Proses pembayaran"
            className="group relative h-11 overflow-hidden rounded-xl px-3.5 text-xs font-bold text-white shadow-[0_10px_28px_rgba(15,23,42,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(15,23,42,0.20)] active:translate-y-0 sm:px-4"
            style={{
              background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
              boxShadow: `0 10px 28px ${palette.primary}35`,
            }}
          >
            {/* Glow */}

            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full bg-white opacity-10 blur-2xl transition-transform duration-500 group-hover:scale-150"
            />

            {/* Shine */}

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-500 group-hover:left-[120%] group-hover:opacity-100"
            />

            <span className="relative z-10 flex items-center justify-center gap-2 whitespace-nowrap">
              <span className="hidden sm:inline">Proses Pembayaran</span>
              <span className="sm:hidden">Bayar</span>

              <ArrowRight
                size={15}
                strokeWidth={2.5}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </span>
          </ActionButton>
        </div>
      </div>
    </StickyActionCard>
  );
}