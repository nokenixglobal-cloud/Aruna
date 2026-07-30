//=====================================================
// apps\web\components\ui\charts\LollipopChartUsage.tsx
//=====================================================

"use client";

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
import { useEffect, useState, useMemo } from "react";

// ==========================================================
// TYPE DEFINITIONS
// ==========================================================
interface UsageItem {
  nama: string;
  total: number;
}

interface ChartProps {
  data?: UsageItem[];
}

interface CategoryTickProps {
  x?: number;
  y?: number;
  payload?: {
    value?: string;
  };
  color: string;
}

// ==========================================================
// CATEGORY LABEL — rata kanan + geser kiri sedikit
// ==========================================================
const CategoryTick = ({
  x = 0,
  y = 0,
  payload,
  color,
}: CategoryTickProps) => {
  if (!payload?.value) return null;

  return (
    <text
      x={x - 14}
      y={y + 5}
      textAnchor="end"
      fill={color}
      fontSize={13}
      dominantBaseline="middle"
      style={{ userSelect: "none" }}
    >
      {payload.value}
    </text>
  );
};

export default function LollipopChartUsage({ data }: ChartProps) {
  const [isDark, setIsDark] = useState(false);

  // ==========================================================
  // DARK MODE DETECTOR
  // ==========================================================
  useEffect(() => {
    const detect = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    detect();

    const obs = new MutationObserver(detect);
    obs.observe(document.documentElement, { attributes: true });
    return () => obs.disconnect();
  }, []);

  // ==========================================================
  // COLORS
  // ==========================================================
  const C = {
    text: isDark ? "#ffffff" : "#111111",
    grid: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
    glow: isDark ? "#52fccc" : "#0ea5e9",
    bar: isDark ? "rgba(82,252,204,0.35)" : "rgba(14,165,233,0.35)",
  };

  // ==========================================================
  // DATA NORMALIZATION + SORT
  // ==========================================================
  const dataset: UsageItem[] = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return [...data]
      .map((item) => ({
        nama: String(item.nama ?? "-"),
        total: Number(item.total ?? 0),
      }))
      .sort((a, b) => b.total - a.total);
  }, [data]);

  // ==========================================================
  // SAFE GUARD
  // ==========================================================
  const safeDataset: UsageItem[] = dataset.length
    ? dataset
    : [{ nama: "-", total: 0 }];

  const max = Math.max(...safeDataset.map((d) => d.total), 0);
  const safeTop = Number.isFinite(max) && max > 0 ? max + 1 : 1;

  // 🔒 UNIQUE TICKS (anti duplicate key warning)
  const safeTicks = useMemo(() => {
    return Array.from(
      new Set([0, Math.floor(safeTop / 2), safeTop])
    );
  }, [safeTop]);

  return (
    <div className="w-full h-[350px] select-none">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={safeDataset}
          layout="vertical"
          barSize={6}
          margin={{ left: 16 }}
        >
          <CartesianGrid
            stroke={C.grid}
            horizontal
            vertical={false}
            strokeDasharray="3 3"
          />

          <YAxis
            dataKey="nama"
            type="category"
            axisLine={false}
            tickLine={false}
            width={85}
            tick={(props: {
              x?: number;
              y?: number;
              payload?: { value?: string };
            }) => <CategoryTick {...props} color={C.text} />}
          />

          <XAxis
            type="number"
            domain={[0, safeTop]}
            ticks={safeTicks}
            tick={{ fill: C.text, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <Bar dataKey="total" fill={C.bar} radius={[5, 5, 5, 5]}>
            <LabelList
              dataKey="total"
              position="right"
              content={(props: {
                x?: number;
                y?: number;
                width?: number;
                value?: number;
              }) => {
                const {
                  x = 0,
                  y = 0,
                  width = 0,
                  value = 0,
                } = props;

                if (value <= 0) return null;

                const cx = x + width + 6;
                const cy = y + 9;

                return (
                  <g>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={8}
                      fill={C.glow}
                      fillOpacity={0.2}
                    />
                    <circle cx={cx} cy={cy} r={4} fill={C.glow} />
                    <text
                      x={cx + 12}
                      y={cy + 3.5}
                      fill={C.text}
                      fontSize={11}
                    >
                      {value}
                    </text>
                  </g>
                );
              }}
            />

          </Bar>

          <Tooltip
            cursor={{ fill: "transparent" }}
            wrapperStyle={{ outline: "none" }}
            formatter={(
              _value: number,
              _label: string,
              ctx: { payload?: UsageItem }
            ) => {
              const payload = ctx?.payload;

              return [
                `${payload?.total ?? 0} perusahaan`,
                payload?.nama ?? "",
              ];
            }}
            contentStyle={{
              background: isDark
                ? "rgba(14,17,21,0.9)"
                : "rgba(255,255,255,0.9)",
              borderRadius: "12px",
              border: `1px solid ${C.grid}`,
              color: C.text,
              backdropFilter: "blur(6px)",
              fontSize: "12px",
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
