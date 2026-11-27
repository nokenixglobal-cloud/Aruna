//=====================================================
// apps\web\components\ui\charts\LollipopChartUsage.tsx
//=====================================================

"use client";

import {
  useMemo,
} from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  CartesianGrid,
} from "recharts";

// ==========================================================
// TYPE DEFINITIONS
// ==========================================================

export interface UsageItem {
  nama: string;
  total: number;
}

interface ChartProps {
  data?: UsageItem[];
  unitLabel?: string;
  height?: number;
  className?: string;
}

interface CategoryTickProps {
  x?: number;
  y?: number;
  payload?: {
    value?: string;
  };
  color: string;
}

interface LabelProps {
  x?: number;
  y?: number;
  width?: number;
  value?: number | string;
}

// ==========================================================
// CATEGORY TICK
// ==========================================================

const CategoryTick = ({
  x = 0,
  y = 0,
  payload,
  color,
}: CategoryTickProps) => {
  if (!payload?.value) {
    return null;
  }

  return (
    <text
      x={x - 14}
      y={y + 5}
      textAnchor="end"
      fill={color}
      fontSize={13}
      dominantBaseline="middle"
      style={{
        userSelect: "none",
      }}
    >
      {payload.value}
    </text>
  );
};

// ==========================================================
// CHART
// ==========================================================

export default function LollipopChartUsage({
  data,
  unitLabel = "item",
  height = 350,
  className = "",
}: ChartProps) {
  // ========================================================
  // DATA NORMALIZATION + SORT
  // ========================================================

  const dataset = useMemo<UsageItem[]>(() => {
    if (!Array.isArray(data)) {
      return [];
    }

    return data
      .map((item) => ({
        nama: String(
          item?.nama ?? "-",
        ),

        total: Number(
          item?.total ?? 0,
        ),
      }))
      .filter((item) =>
        Number.isFinite(item.total),
      )
      .sort(
        (a, b) =>
          b.total - a.total,
      );
  }, [data]);

  // ========================================================
  // SAFE DATA
  // ========================================================

  const safeDataset: UsageItem[] =
    dataset.length > 0
      ? dataset
      : [
          {
            nama: "-",
            total: 0,
          },
        ];

  // ========================================================
  // MAX
  // ========================================================

  const max = Math.max(
    ...safeDataset.map(
      (item) => item.total,
    ),
    0,
  );

  const safeTop =
    Number.isFinite(max) &&
    max > 0
      ? max + 1
      : 1;

  // ========================================================
  // UNIQUE TICKS
  // ========================================================

  const safeTicks = useMemo(
    () =>
      Array.from(
        new Set([
          0,
          Math.floor(
            safeTop / 2,
          ),
          safeTop,
        ]),
      ),
    [safeTop],
  );

  // ========================================================
  // THEME COLORS
  // ========================================================

  const textColor =
    "var(--fg)";

  const softTextColor =
    "var(--text-soft)";

  const gridColor =
    "var(--border-soft)";

  const primaryColor =
    "var(--brand-primary)";

  const primarySoftColor =
    "var(--brand-primary-soft)";

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div
      className={`
        w-full
        select-none
        ${className}
      `}
      style={{
        height,
      }}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
      >
        <BarChart
          data={safeDataset}
          layout="vertical"
          barSize={6}
          margin={{
            left: 16,
            right: 30,
          }}
        >
          {/* =================================================
              GRID
          ================================================= */}

          <CartesianGrid
            stroke={gridColor}
            horizontal
            vertical={false}
            strokeDasharray="3 3"
          />

          {/* =================================================
              Y AXIS
          ================================================= */}

          <YAxis
            dataKey="nama"
            type="category"
            axisLine={false}
            tickLine={false}
            width={85}
            tick={(
              props: {
                x?: number;
                y?: number;
                payload?: {
                  value?: string;
                };
              },
            ) => (
              <CategoryTick
                {...props}
                color={textColor}
              />
            )}
          />

          {/* =================================================
              X AXIS
          ================================================= */}

          <XAxis
            type="number"
            domain={[
              0,
              safeTop,
            ]}
            ticks={safeTicks}
            tick={{
              fill: softTextColor,
              fontSize: 12,
            }}
            axisLine={false}
            tickLine={false}
          />

          {/* =================================================
              BAR
          ================================================= */}

          <Bar
            dataKey="total"
            fill={primarySoftColor}
            radius={[
              5,
              5,
              5,
              5,
            ]}
          >
            {/* =================================================
                LOLLIPOP LABEL
            ================================================= */}

            <LabelList
              dataKey="total"
              position="right"
              content={(
                props: LabelProps,
              ) => {
                const {
                  x = 0,
                  y = 0,
                  width = 0,
                  value = 0,
                } = props;

                const numericValue =
                  Number(value);

                if (
                  !Number.isFinite(
                    numericValue,
                  ) ||
                  numericValue <= 0
                ) {
                  return null;
                }

                const cx =
                  x +
                  width +
                  6;

                const cy =
                  y + 9;

                return (
                  <g>
                    {/* Glow */}

                    <circle
                      cx={cx}
                      cy={cy}
                      r={8}
                      fill={
                        primaryColor
                      }
                      fillOpacity={0.18}
                    />

                    {/* Core */}

                    <circle
                      cx={cx}
                      cy={cy}
                      r={4}
                      fill={
                        primaryColor
                      }
                    />

                    {/* Value */}

                    <text
                      x={cx + 12}
                      y={cy + 3.5}
                      fill={textColor}
                      fontSize={11}
                      fontWeight={500}
                    >
                      {numericValue}
                    </text>
                  </g>
                );
              }}
            />
          </Bar>

          {/* =================================================
              TOOLTIP
          ================================================= */}

          <Tooltip
            cursor={{
              fill: "transparent",
            }}
            wrapperStyle={{
              outline: "none",
            }}
            formatter={(
              value: number | string,
            ) => {
              const numericValue =
                Number(value);

              return [
                `${Number.isFinite(numericValue) ? numericValue : 0} ${unitLabel}`,
                "Total",
              ];
            }}
            contentStyle={{
              background:
                "var(--card)",

              border:
                "1px solid var(--border-soft)",

              borderRadius:
                "12px",

              color:
                "var(--fg)",

              backdropFilter:
                "blur(12px)",

              fontSize:
                "12px",

              boxShadow:
                "0 20px 50px rgba(0,0,0,0.15)",
            }}
            labelStyle={{
              color:
                "var(--fg)",
            }}
            itemStyle={{
              color:
                "var(--brand-primary)",
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

