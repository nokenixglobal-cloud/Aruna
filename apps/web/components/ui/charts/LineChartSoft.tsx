//=====================================================
// apps\web\components\ui\charts\LineChartSoft.tsx
//=====================================================

"use client";

import {
  useId,
} from "react";

import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import clsx from "clsx";

/* =====================================================
   TYPES
===================================================== */

export interface LineChartItem {
  [key: string]: string | number | null | undefined;
}

interface LineChartSoftProps {
  data?: LineChartItem[];
  dataKey?: string;
  xKey?: string;
  height?: number;
  color?: string;
  className?: string;
  valueFormatter?: (
    value: number | string,
  ) => string;
}

/* =====================================================
   LINE CHART SOFT
===================================================== */

export default function LineChartSoft({
  data,
  dataKey = "value",
  xKey = "name",
  height = 260,
  color,
  className,
  valueFormatter,
}: LineChartSoftProps) {
  /* ===================================================
     SAFE DATA
  =================================================== */

  const safeData = Array.isArray(data)
    ? data
    : [];

  /* ===================================================
     UNIQUE IDS
  =================================================== */

  const chartId = useId().replace(
    /:/g,
    "",
  );

  const gradientId =
    `lineChartAreaGradient-${chartId}`;

  const glowId =
    `lineChartSoftGlow-${chartId}`;

  /* ===================================================
     CHART COLOR
  =================================================== */

  const chartColor =
    color ||
    "var(--brand-primary)";

  /* ===================================================
     FORMATTER
  =================================================== */

  const formatValue = (
    value: number | string,
  ) => {
    if (valueFormatter) {
      return valueFormatter(value);
    }

    return String(value);
  };

  /* ===================================================
     EMPTY STATE
  =================================================== */

  if (safeData.length === 0) {
    return (
      <div
        className={clsx(
          `
            flex
            w-full
            items-center
            justify-center
            rounded-2xl
            border
            border-dashed
            border-[var(--border-soft)]
            bg-[var(--surface)]
            text-sm
            text-[var(--text-soft)]
          `,
          className,
        )}
        style={{
          height,
        }}
      >
        Belum ada data grafik
      </div>
    );
  }

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className={clsx(
        `
          relative
          w-full
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface)]
          shadow-[0_10px_30px_rgba(0,0,0,0.06)]
          transition-colors
          duration-300
        `,
        className,
      )}
      style={{
        height,
      }}
    >
      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-20
          -top-20
          h-40
          w-40
          rounded-full
          opacity-10
          blur-3xl
        "
        style={{
          background: chartColor,
        }}
      />

      {/* =================================================
          CHART
      ================================================= */}

      <div className="relative z-10 h-full w-full p-6">
        <ResponsiveContainer
          width="100%"
          height="100%"
        >
          <LineChart
            data={safeData}
            margin={{
              top: 8,
              right: 8,
              left: -10,
              bottom: 0,
            }}
          >
            {/* =================================================
                DEFINITIONS
            ================================================= */}

            <defs>
              <linearGradient
                id={gradientId}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={chartColor}
                  stopOpacity={0.28}
                />

                <stop
                  offset="55%"
                  stopColor={chartColor}
                  stopOpacity={0.10}
                />

                <stop
                  offset="100%"
                  stopColor={chartColor}
                  stopOpacity={0.015}
                />
              </linearGradient>

              <filter
                id={glowId}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="5"
                  floodColor={chartColor}
                  floodOpacity="0.28"
                />
              </filter>
            </defs>

            {/* =================================================
                GRID
            ================================================= */}

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-soft)"
              strokeOpacity={0.55}
              vertical={false}
            />

            {/* =================================================
                X AXIS
            ================================================= */}

            <XAxis
              dataKey={xKey}
              tick={{
                fontSize: 11,
                fill: "var(--text-soft)",
              }}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
            />

            {/* =================================================
                Y AXIS
            ================================================= */}

            <YAxis
              tick={{
                fontSize: 11,
                fill: "var(--text-soft)",
              }}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
            />

            {/* =================================================
                TOOLTIP
            ================================================= */}

            <Tooltip
              cursor={{
                stroke: "var(--border-soft)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
              wrapperStyle={{
                outline: "none",
              }}
              contentStyle={{
                borderRadius: "14px",
                border: "1px solid var(--border-soft)",
                background: "var(--card)",
                color: "var(--fg)",
                boxShadow: "0 15px 40px rgba(0,0,0,0.12)",
                backdropFilter: "blur(14px)",
              }}
              labelStyle={{
                color: "var(--text-soft)",
                fontSize: "11px",
                marginBottom: "4px",
              }}
              itemStyle={{
                color: chartColor,
                fontSize: "12px",
                fontWeight: 600,
              }}
              formatter={(value: number | string | undefined) =>
                formatValue(value ?? "")
              }
            />

            {/* =================================================
                AREA
            ================================================= */}

            <Area
              type="monotone"
              dataKey={dataKey}
              stroke="none"
              fill={`url(#${gradientId})`}
              fillOpacity={1}
              activeDot={false}
            />

            {/* =================================================
                MAIN LINE
            ================================================= */}

            <Line
              type="monotone"
              dataKey={dataKey}
              stroke={chartColor}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={{
                r: 3.5,
                fill:
                  "var(--card)",
                stroke: chartColor,
                strokeWidth: 2,
              }}
              activeDot={{
                r: 6,
                fill: chartColor,
                stroke:
                  "var(--card)",
                strokeWidth: 3,
              }}
              filter={`url(#${glowId})`}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

