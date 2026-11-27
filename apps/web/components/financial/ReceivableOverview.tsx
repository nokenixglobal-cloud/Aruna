//=====================================================
// apps\web\components\financial\ReceivableOverview.tsx
//=====================================================

"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  CreditCard,
  ReceiptText,
  Wallet,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";

export interface ReceivableOverviewData {
  totalReceivable: number;
  totalDp: number;
  totalPaid: number;
  outstanding: number;
  transactionCount: number;
  partialCount: number;
}

interface ReceivableOverviewProps {
  data: ReceivableOverviewData;
  currency?: string;
  title?: string;
  description?: string;
  className?: string;
}

function formatCurrency(
  value: number,
  currency = "IDR",
) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(
    Number(value) || 0,
  );
}

export default function ReceivableOverview({
  data,
  currency = "IDR",
  title = "Piutang & DP",
  description = "Ringkasan posisi pembayaran workspace aktif.",
  className = "",
}: ReceivableOverviewProps) {
  const { palette } = useTheme();

  const outstanding = Number(data.outstanding) || 0;
  const totalDp = Number(data.totalDp) || 0;
  const totalPaid = Number(data.totalPaid) || 0;
  const totalReceivable =
    Number(data.totalReceivable) || 0;

  const paidRatio =
    totalReceivable > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (totalPaid / totalReceivable) * 100,
          ),
        )
      : 0;

  const outstandingRatio =
    totalReceivable > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (outstanding / totalReceivable) * 100,
          ),
        )
      : 0;

  return (
    <GlassCard
      className={`
        group
        relative
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        shadow-sm
        transition-all
        duration-500
        hover:shadow-xl
        sm:p-6
        ${className}
      `}
    >
      {/* =================================================
          TITAN AMBIENT
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -right-28
          -top-28
          h-72
          w-72
          rounded-full
          opacity-[0.13]
          blur-3xl
          transition-transform
          duration-700
          group-hover:scale-110
        "
        style={{
          background: palette.primary,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-32
          -left-24
          h-64
          w-64
          rounded-full
          opacity-[0.07]
          blur-3xl
        "
        style={{
          background: palette.accent,
        }}
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-[0.025]
        "
        style={{
          background: `
            linear-gradient(
              135deg,
              ${palette.primary},
              transparent 42%,
              ${palette.secondary}
            )
          `,
        }}
      />

      {/* =================================================
          TOP EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-8
          right-8
          top-0
          h-px
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          flex
          flex-col
          gap-4
          sm:flex-row
          sm:items-start
          sm:justify-between
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              relative
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--brand-primary-soft)]
              shadow-sm
            "
          >
            <span
              aria-hidden="true"
              className="
                absolute
                inset-0
                opacity-70
              "
              style={{
                background: `
                  linear-gradient(
                    135deg,
                    ${palette.primary}18,
                    transparent 60%,
                    ${palette.accent}10
                  )
                `,
              }}
            />

            <CreditCard
              size={22}
              strokeWidth={2}
              className="relative z-10"
              style={{
                color: palette.primary,
              }}
            />
          </div>

          <div className="min-w-0">
            <div
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.18em]
              "
              style={{
                color: palette.primary,
              }}
            >
              Receivables Intelligence
            </div>

            <h3
              className="
                mt-1
                truncate
                text-lg
                font-black
                tracking-tight
                text-[var(--fg)]
                sm:text-xl
              "
            >
              {title}
            </h3>

            <p
              className="
                mt-1
                text-xs
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          </div>
        </div>

        {/* STATUS */}

        <div
          className="
            inline-flex
            w-fit
            items-center
            gap-2
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-3
            py-1.5
            shadow-sm
          "
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background:
                outstanding > 0
                  ? palette.warning
                  : palette.success,
              boxShadow: `
                0 0 0 3px
                ${
                  outstanding > 0
                    ? palette.warning
                    : palette.success
                }14
              `,
            }}
          />

          <span
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            {outstanding > 0
              ? "Outstanding"
              : "Fully Paid"}
          </span>
        </div>
      </div>

      {/* =================================================
          HERO BALANCE
      ================================================= */}

      <div
        className="
          relative
          mt-6
          overflow-hidden
          rounded-[24px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-5
          sm:p-6
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            right-0
            top-0
            h-32
            w-32
            rounded-full
            opacity-[0.10]
            blur-2xl
          "
          style={{
            background: palette.primary,
          }}
        />

        <div
          className="
            relative
            flex
            flex-col
            gap-5
            sm:flex-row
            sm:items-end
            sm:justify-between
          "
        >
          <div>
            <p
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--text-soft)]
              "
            >
              Outstanding Balance
            </p>

            <p
              className="
                mt-2
                break-all
                text-3xl
                font-black
                tracking-[-0.04em]
                text-[var(--fg)]
                sm:text-4xl
              "
            >
              {formatCurrency(
                outstanding,
                currency,
              )}
            </p>

            <div
              className="
                mt-2
                flex
                items-center
                gap-2
                text-xs
              "
            >
              {outstanding > 0 ? (
                <ArrowUpRight
                  size={14}
                  style={{
                    color: palette.warning,
                  }}
                />
              ) : (
                <ArrowDownRight
                  size={14}
                  style={{
                    color: palette.success,
                  }}
                />
              )}

              <span className="text-[var(--text-soft)]">
                {formatNumber(
                  data.transactionCount,
                )}{" "}
                transaksi piutang
              </span>
            </div>
          </div>

          {/* DONUT */}

          <div className="relative h-28 w-28 shrink-0">
            <div
              className="
                absolute
                inset-0
                rounded-full
              "
							style={{
								background: `conic-gradient(
									${palette.success} ${paidRatio}%,
									${palette.warning} ${paidRatio}% ${
										paidRatio + outstandingRatio
									}%,
									var(--border-soft) ${
										paidRatio + outstandingRatio
									}%
								)`,
							}}
            />

            <div
              className="
                absolute
                inset-[9px]
                flex
                flex-col
                items-center
                justify-center
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
              "
            >
              <span
                className="
                  text-lg
                  font-black
                  text-[var(--fg)]
                "
              >
                {Math.round(paidRatio)}%
              </span>

              <span
                className="
                  text-[8px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-muted)]
                "
              >
                Paid
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          FINANCIAL BREAKDOWN
      ================================================= */}

      <div
        className="
          relative
          mt-4
          grid
          grid-cols-1
          gap-3
          sm:grid-cols-3
        "
      >
        <FinancialItem
          icon={ReceiptText}
          label="Total Piutang"
          value={formatCurrency(
            totalReceivable,
            currency,
          )}
          color={palette.primary}
        />

        <FinancialItem
          icon={Wallet}
          label="Total DP"
          value={formatCurrency(
            totalDp,
            currency,
          )}
          color={palette.accent}
        />

        <FinancialItem
          icon={CreditCard}
          label="Total Dibayar"
          value={formatCurrency(
            totalPaid,
            currency,
          )}
          color={palette.success}
        />
      </div>

      {/* =================================================
          PAYMENT BAR
      ================================================= */}

      <div className="relative mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            Payment Progress
          </span>

          <span
            className="
              text-[10px]
              font-bold
              text-[var(--fg)]
            "
          >
            {Math.round(paidRatio)}%
          </span>
        </div>

        <div
          className="
            h-2
            overflow-hidden
            rounded-full
            bg-[var(--surface-soft)]
          "
        >
          <div
            className="
              h-full
              rounded-full
              transition-all
              duration-700
            "
            style={{
              width: `${paidRatio}%`,
              background: `
                linear-gradient(
                  90deg,
                  ${palette.primary},
                  ${palette.success}
                )
              `,
              boxShadow: `
                0 0 14px
                ${palette.success}45
              `,
            }}
          />
        </div>

        <div
          className="
            mt-2
            flex
            items-center
            justify-between
            text-[9px]
            font-medium
            text-[var(--text-muted)]
          "
        >
          <span>
            {formatNumber(data.partialCount)} transaksi DP
          </span>

          <span>
            {Math.round(outstandingRatio)}% outstanding
          </span>
        </div>
      </div>

      {/* =================================================
          BOTTOM EDGE
      ================================================= */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-8
          right-8
          h-px
          opacity-30
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              ${palette.accent},
              transparent
            )
          `,
        }}
      />
    </GlassCard>
  );
}

/* =====================================================
   FINANCIAL ITEM
===================================================== */

function FinancialItem({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div
      className="
        group/item
        relative
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-4
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:shadow-md
      "
    >
      <div className="flex items-center gap-3">
        <div
          className="
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-xl
          "
          style={{
            background: `${color}10`,
            color,
          }}
        >
          <Icon size={17} strokeWidth={2} />
        </div>

        <div className="min-w-0">
          <p
            className="
              truncate
              text-[9px]
              font-bold
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              truncate
              text-sm
              font-black
              text-[var(--fg)]
            "
          >
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

