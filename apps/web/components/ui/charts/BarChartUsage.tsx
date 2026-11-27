"use client";

// ===============================================
// apps\web\components\ui\charts\BarChartUsage.tsx
// ===============================================

import {
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LabelList,
} from "recharts";

// ==========================================================
// TYPE DEFINITIONS
// ==========================================================

export interface BarChartUsageItem {
  nama: string;
  total: number;
  [key: string]: string | number;
}

interface ChartProps {
  data?: BarChartUsageItem[];
  unitLabel?: string;
  height?: number;
  className?: string;
}

type ChartTheme = {
  text: string;
  grid: string;
  primary: string;
  secondary: string;
  accent: string;
  surface: string;
  border: string;
};

// ==========================================================
// COMPONENT
// ==========================================================

export default function BarChartUsage({
  data,
  unitLabel = "item",
  height = 320,
  className = "",
}: ChartProps) {
  // ========================================================
  // THEME STATE
  // ========================================================

  const [theme, setTheme] =
    useState<ChartTheme>({
      text: "#111827",
      grid: "rgba(0,0,0,0.08)",
      primary: "#3B82F6",
      secondary: "#1E40AF",
      accent: "#60A5FA",
      surface: "#ffffff",
      border: "#e5e7eb",
    });

  const [isDark, setIsDark] =
    useState(false);

  // ========================================================
  // UNIQUE ID
  // ========================================================

  const chartId =
    useId().replace(
      /:/g,
      "",
    );

  const gradientId =
    `glassBar-${chartId}`;

  // ========================================================
  // READ CSS THEME VARIABLES
  // ========================================================

  useEffect(() => {
    const readTheme = () => {
      const root =
        document.documentElement;

      const styles =
        getComputedStyle(root);

      const dark =
        root.classList.contains(
          "dark",
        );

      const getVariable = (
        name: string,
        fallback: string,
      ) => {
        const value =
          styles
            .getPropertyValue(name)
            .trim();

        return value || fallback;
      };

      setIsDark(dark);

      setTheme({
        text: getVariable(
          "--chart-text-color",
          dark
            ? "#ffffff"
            : "#111827",
        ),

        grid: getVariable(
          "--chart-grid-color",
          dark
            ? "rgba(255,255,255,0.12)"
            : "rgba(0,0,0,0.08)",
        ),

        primary: getVariable(
          "--primary",
          "#3B82F6",
        ),

        secondary: getVariable(
          "--secondary",
          "#1E40AF",
        ),

        accent: getVariable(
          "--accent",
          "#60A5FA",
        ),

        surface: getVariable(
          "--surface",
          dark
            ? "#020617"
            : "#ffffff",
        ),

        border: getVariable(
          "--border-soft",
          dark
            ? "#334155"
            : "#e5e7eb",
        ),
      });
    };

    readTheme();

    const observer =
      new MutationObserver(
        readTheme,
      );

    observer.observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: [
          "class",
          "style",
          "data-theme-mode",
        ],
      },
    );

    const interval =
      window.setInterval(
        readTheme,
        500,
      );

    return () => {
      observer.disconnect();
      window.clearInterval(
        interval,
      );
    };
  }, []);

  // ========================================================
  // DATA NORMALIZATION
  // ========================================================

  const dataset =
    useMemo<BarChartUsageItem[]>(
      () => {
        if (!Array.isArray(data)) {
          return [];
        }

        return data.map(
          (item) => {
            const total =
              Number(
                item?.total ?? 0,
              );

            return {
              ...item,

              nama: String(
                item?.nama ?? "-",
              ),

              total:
                Number.isFinite(
                  total,
                )
                  ? total
                  : 0,
            };
          },
        );
      },
      [data],
    );

  // ========================================================
  // DYNAMIC Y AXIS
  // ========================================================

  const maxVal =
    Math.max(
      ...dataset.map(
        (item) =>
          Math.max(
            item.total,
            0,
          ),
      ),
      0,
    );

  const top =
    Math.max(
      1,
      Math.ceil(
        maxVal + 1,
      ),
    );

  const step =
    top <= 10
      ? 1
      : Math.ceil(
          top / 10,
        );

  const ticks =
    Array.from(
      {
        length:
          Math.floor(
            top / step,
          ) + 1,
      },
      (_, index) =>
        index * step,
    ).filter(
      (value) =>
        value <= top,
    );

  // ========================================================
  // CHART KEY
  // ========================================================

  const chartKey =
    `${chartId}-${isDark ? "dark" : "light"}`;

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <div
      key={chartKey}
      className={`
        w-full
        select-none
        outline-none
        focus:outline-none
        focus:ring-0
        ${className}
      `}
      style={{
        height,
      }}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        className="
          outline-none
          focus:outline-none
        "
        style={{
          outline: "none",
        }}
      >
        <BarChart
          data={dataset}
          barSize={48}
          margin={{
            top: 8,
            right: 4,
            bottom: 55,
            left: 0,
          }}
        >
          {/* ==================================================
              GRADIENT
          ================================================== */}

          <defs>
            <linearGradient
              id={gradientId}
              x1="0"
              y1="1"
              x2="0"
              y2="0"
            >
              <stop
                offset="0%"
                stopColor={
                  theme.primary
                }
                stopOpacity={0.55}
              />

              <stop
                offset="55%"
                stopColor={
                  theme.accent
                }
                stopOpacity={0.72}
              />

              <stop
                offset="100%"
                stopColor={
                  theme.secondary
                }
                stopOpacity={0.92}
              />
            </linearGradient>
          </defs>

          {/* ==================================================
              GRID
          ================================================== */}

          <CartesianGrid
            stroke={
              theme.grid
            }
            vertical={false}
            strokeDasharray="3 4"
          />

          {/* ==================================================
              Y AXIS
          ================================================== */}

          <YAxis
            tick={{
              fill: theme.text,
              fontSize: 12,
            }}
            axisLine={false}
            tickLine={false}
            width={34}
            domain={[
              0,
              top,
            ]}
            ticks={ticks}
            allowDecimals={false}
          />

          {/* ==================================================
              X AXIS
          ================================================== */}

          <XAxis
            dataKey="nama"
            interval={0}
            axisLine={false}
            tickLine={false}
            tick={{
              fill: theme.text,
              fontSize: 10,
              angle: -35,
              textAnchor: "end",
              dy: 12,
            }}
          />

          {/* ==================================================
              TOOLTIP
          ================================================== */}

          <Tooltip
            cursor={{
              fill: "transparent",
            }}
            wrapperStyle={{
              outline: "none",
            }}
            contentStyle={{
              background:
                theme.surface,
              border:
                `1px solid ${theme.border}`,
              borderRadius:
                "14px",
              boxShadow:
                isDark
                  ? "0 20px 50px rgba(0,0,0,0.35)"
                  : "0 20px 50px rgba(0,0,0,0.12)",
              backdropFilter:
                "blur(12px)",
              color:
                theme.text,
            }}
            labelStyle={{
              color:
                theme.text,
              fontWeight: 600,
              marginBottom: 4,
            }}
            itemStyle={{
              color:
                theme.primary,
            }}
            formatter={(
              value: number | string | undefined,
            ) => {
              const numericValue =
                Number(value);

              return [
                `${
                  Number.isFinite(
                    numericValue,
                  )
                    ? numericValue
                    : 0
                } ${unitLabel}`,
                "Total",
              ];
            }}
          />

          {/* ==================================================
              BAR
          ================================================== */}

          <Bar
            dataKey="total"
            fill={`url(#${gradientId})`}
            radius={[
              7,
              7,
              3,
              3,
            ]}
            animationDuration={650}
            animationEasing="ease-out"
          >
            <LabelList
              dataKey="total"
              fill={theme.text}
              fontSize={11}
              fontWeight={600}
              position="top"
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

