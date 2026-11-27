//====================================================
// apps\web\components\financial\ProfitMarginChart.tsx
//====================================================

"use client";

import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
  TrendingUp,
  Wallet,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import { useTheme } from "@/components/ui/theme";

export interface ProfitMarginData {
  revenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  grossMargin: number;
  transactionCount: number;
}

interface ProfitMarginChartProps {
  data: ProfitMarginData;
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

function formatPercent(value: number) {
  return `${Number(value || 0).toLocaleString(
    "id-ID",
    {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    },
  )}%`;
}

export default function ProfitMarginChart({
  data,
  currency = "IDR",
  title = "Profit & Margin",
  description = "Analisis pendapatan, HPP, dan profit workspace aktif.",
  className = "",
}: ProfitMarginChartProps) {
  const { palette } = useTheme();

  const revenue = Math.max(
    0,
    Number(data.revenue) || 0,
  );

  const cogs = Math.max(
    0,
    Number(data.costOfGoodsSold) || 0,
  );

  const grossProfit =
    Number(data.grossProfit) || 0;

  const grossMargin =
    Number(data.grossMargin) || 0;

  const profitRatio =
    revenue > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (Math.max(grossProfit, 0) / revenue) *
              100,
          ),
        )
      : 0;

  const cogsRatio =
    revenue > 0
      ? Math.min(
          100,
          Math.max(0, (cogs / revenue) * 100),
        )
      : 0;

  const maxValue = Math.max(
    revenue,
    cogs,
    Math.abs(grossProfit),
    1,
  );

  const chartValues = useMemo(
    () => [
      {
        label: "Revenue",
        value: revenue,
        color: palette.primary,
        icon: TrendingUp,
      },
      {
        label: "HPP",
        value: cogs,
        color: palette.warning,
        icon: Wallet,
      },
      {
        label: "Gross Profit",
        value: grossProfit,
        color:
          grossProfit >= 0
            ? palette.success
            : palette.danger,
        icon: CircleDollarSign,
      },
    ],
    [
      revenue,
      cogs,
      grossProfit,
      palette.primary,
      palette.warning,
      palette.success,
      palette.danger,
    ],
  );

  const performanceColor =
    grossProfit >= 0
      ? palette.success
      : palette.danger;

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
        p-4
        shadow-sm
        transition-all
        duration-500
        hover:shadow-xl
        sm:p-5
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
          -left-28
          -top-28
          h-72
          w-72
          rounded-full
          opacity-[0.12]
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
          -right-28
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
              transparent 44%,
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
          items-center
          justify-between
          gap-3
        "
      >
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="
              relative
              flex
              h-11
              w-11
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

            <BarChart3
              size={21}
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
                text-[9px]
                font-black
                uppercase
                tracking-[0.18em]
              "
              style={{
                color: palette.primary,
              }}
            >
              Financial Intelligence
            </div>

            <h3
              className="
                mt-0.5
                truncate
                text-base
                font-black
                tracking-tight
                text-[var(--fg)]
                sm:text-lg
              "
            >
              {title}
            </h3>

            <p
              className="
                mt-0.5
                truncate
                text-[10px]
                text-[var(--text-soft)]
                sm:text-xs
              "
            >
              {description}
            </p>
          </div>
        </div>

        {/* MARGIN BADGE */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-1.5
            rounded-full
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-2.5
            py-1.5
            shadow-sm
          "
        >
          {grossMargin >= 0 ? (
            <ArrowUpRight
              size={12}
              style={{
                color: palette.success,
              }}
            />
          ) : (
            <ArrowDownRight
              size={12}
              style={{
                color: palette.danger,
              }}
            />
          )}

          <span
            className="
              hidden
              text-[8px]
              font-black
              uppercase
              tracking-[0.12em]
              text-[var(--text-soft)]
              sm:inline
            "
          >
            Margin
          </span>

          <span
            className="
              text-[10px]
              font-black
              text-[var(--fg)]
              sm:text-xs
            "
          >
            {formatPercent(grossMargin)}
          </span>
        </div>
      </div>

      {/* =================================================
          HERO PROFIT
      ================================================= */}

      <div
        className="
          relative
          mt-4
          overflow-hidden
          rounded-[24px]
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          p-4
          sm:p-5
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -right-8
            -top-8
            h-40
            w-40
            rounded-full
            opacity-[0.10]
            blur-3xl
          "
          style={{
            background: performanceColor,
          }}
        />

        <div
          className="
            relative
            flex
            items-center
            justify-between
            gap-5
          "
        >
          {/* PROFIT */}

          <div className="min-w-0 flex-1">
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background:
                    performanceColor,
                  boxShadow: `
                    0 0 0 3px
                    ${performanceColor}14
                  `,
                }}
              />

              <p
                className="
                  text-[9px]
                  font-black
                  uppercase
                  tracking-[0.16em]
                  text-[var(--text-soft)]
                "
              >
                Gross Profit
              </p>
            </div>

            <p
              className="
                mt-1
                break-all
                text-2xl
                font-black
                tracking-[-0.045em]
                text-[var(--fg)]
                sm:text-3xl
              "
            >
              {formatCurrency(
                grossProfit,
                currency,
              )}
            </p>

            <p
              className="
                mt-1
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Revenue − Cost of Goods Sold
            </p>

            {/* MARGIN PROGRESS */}

            <div className="mt-4 max-w-xl">
              <div className="mb-1.5 flex items-center justify-between">
                <span
                  className="
                    text-[8px]
                    font-black
                    uppercase
                    tracking-[0.13em]
                    text-[var(--text-soft)]
                  "
                >
                  Gross Margin
                </span>

                <span
                  className="
                    text-[9px]
                    font-black
                    text-[var(--fg)]
                  "
                >
                  {formatPercent(grossMargin)}
                </span>
              </div>

              <div
                className="
                  h-1.5
                  overflow-hidden
                  rounded-full
                  bg-[var(--card)]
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
                    width: `${profitRatio}%`,
                    background: `
                      linear-gradient(
                        90deg,
                        ${palette.primary},
                        ${performanceColor}
                      )
                    `,
                    boxShadow: `
                      0 0 16px
                      ${performanceColor}40
                    `,
                  }}
                />
              </div>
            </div>
          </div>

          {/* DONUT */}

          <div
            className="
              relative
              h-20
              w-20
              shrink-0
              sm:h-24
              sm:w-24
            "
          >
            <div
              className="
                absolute
                inset-0
                rounded-full
                shadow-sm
              "
              style={{
                background: `conic-gradient(
                  ${palette.success} ${profitRatio}%,
                  ${palette.warning} ${profitRatio}% 100%
                )`,
              }}
            />

            <div
              className="
                absolute
                inset-[7px]
                flex
                flex-col
                items-center
                justify-center
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                shadow-inner
                sm:inset-[8px]
              "
            >
              <span
                className="
                  text-base
                  font-black
                  tracking-tight
                  text-[var(--fg)]
                  sm:text-lg
                "
              >
                {formatPercent(grossMargin)}
              </span>

              <span
                className="
                  mt-0.5
                  text-[7px]
                  font-black
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-muted)]
                "
              >
                Margin
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          REVENUE COMPOSITION
      ================================================= */}

      <div className="relative mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <span
            className="
              text-[9px]
              font-black
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            Revenue Composition
          </span>

          <span
            className="
              text-[8px]
              font-semibold
              text-[var(--text-muted)]
            "
          >
            100% Revenue
          </span>
        </div>

        <div
          className="
            flex
            h-2
            overflow-hidden
            rounded-full
            bg-[var(--surface-soft)]
          "
        >
          <div
            className="h-full transition-all duration-700"
            style={{
              width: `${Math.min(
                100,
                cogsRatio,
              )}%`,
              background: palette.warning,
            }}
          />

          <div
            className="h-full transition-all duration-700"
            style={{
              width: `${profitRatio}%`,
              background: palette.success,
            }}
          />
        </div>

        <div
          className="
            mt-2
            flex
            items-center
            justify-between
            gap-4
          "
        >
          <LegendItem
            color={palette.warning}
            label="HPP"
            value={formatPercent(
              cogsRatio,
            )}
          />

          <LegendItem
            color={palette.success}
            label="Gross Profit"
            value={formatPercent(
              profitRatio,
            )}
          />
        </div>
      </div>

      {/* =================================================
          DETAIL STRIP
      ================================================= */}

      <div
        className="
          relative
          mt-4
          grid
          grid-cols-3
          gap-2
        "
      >
        {chartValues.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="
                group/item
                relative
                min-w-0
                overflow-hidden
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                px-2.5
                py-3
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:shadow-md
                sm:px-3
              "
            >
              <div
                className="
                  flex
                  min-w-0
                  items-center
                  gap-2
                  sm:gap-2.5
                "
              >
                <div
                  className="
                    flex
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                  "
                  style={{
                    background: `${item.color}10`,
                    color: item.color,
                  }}
                >
                  <Icon
                    size={15}
                    strokeWidth={2}
                  />
                </div>

                <div className="min-w-0">
                  <p
                    className="
                      truncate
                      text-[8px]
                      font-black
                      uppercase
                      tracking-[0.1em]
                      text-[var(--text-soft)]
                    "
                  >
                    {item.label}
                  </p>

                  <p
                    className="
                      mt-0.5
                      truncate
                      text-[10px]
                      font-black
                      tracking-tight
                      text-[var(--fg)]
                      sm:text-xs
                    "
                  >
                    {formatCurrency(
                      item.value,
                      currency,
                    )}
                  </p>
                </div>
              </div>

              <div
                className="
                  mt-2
                  h-1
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
                    width: `${Math.min(
                      100,
                      (Math.abs(item.value) /
                        maxValue) *
                        100,
                    )}%`,
                    background: item.color,
                  }}
                />
              </div>

              <span
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  bottom-0
                  left-1/2
                  h-px
                  w-0
                  -translate-x-1/2
                  opacity-0
                  transition-all
                  duration-300
                  group-hover/item:w-2/3
                  group-hover/item:opacity-70
                "
                style={{
                  background: `
                    linear-gradient(
                      90deg,
                      transparent,
                      ${item.color},
                      transparent
                    )
                  `,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* =================================================
          FOOTER
      ================================================= */}

      <div
        className="
          relative
          mt-4
          flex
          items-center
          justify-between
          gap-3
          border-t
          border-[var(--border-soft)]
          pt-3
        "
      >
        <div className="flex items-center gap-1.5">
          <span
            className="
              flex
              h-5
              min-w-5
              items-center
              justify-center
              rounded-full
              px-1.5
              font-mono
              text-[8px]
              font-black
            "
            style={{
              background: `${palette.primary}10`,
              color: palette.primary,
            }}
          >
            {formatNumber(
              data.transactionCount,
            )}
          </span>

          <span
            className="
              text-[9px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            transaksi
          </span>
        </div>

        <div
          className="
            flex
            items-center
            gap-1.5
            text-[8px]
            font-black
            uppercase
            tracking-[0.12em]
            text-[var(--text-muted)]
          "
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background:
                performanceColor,
              boxShadow: `
                0 0 0 3px
                ${performanceColor}12
              `,
            }}
          />

          Financial overview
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
   LEGEND
===================================================== */

function LegendItem({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <div
      className="
        flex
        min-w-0
        items-center
        justify-between
        gap-3
      "
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 8px ${color}55`,
          }}
        />

        <span
          className="
            truncate
            text-[9px]
            font-semibold
            text-[var(--text-soft)]
          "
        >
          {label}
        </span>
      </div>

      <span
        className="
          shrink-0
          text-[9px]
          font-black
          text-[var(--fg)]
        "
      >
        {value}
      </span>
    </div>
  );
}

