//================================================
// apps\web\components\ui\charts\LineChartSoft.tsx
//================================================

"use client";

import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
} from "recharts";

import clsx from "clsx";

interface LineChartSoftProps {
  data?: any[];
  dataKey?: string;
  xKey?: string;
  height?: number;
  color?: string;
  className?: string;
}

export default function LineChartSoft({
  data,
  dataKey = "value",
  xKey = "name",
  height = 260,
  color = "#6366F1",
  className,
}: LineChartSoftProps) {
  const safeData = Array.isArray(data) ? data : [];

  if (safeData.length === 0) {
    return (
      <div
        className="w-full rounded-2xl border border-dashed border-gray-300 dark:border-[#2F353A] flex items-center justify-center text-sm text-gray-500"
        style={{ height }}
      >
        Belum ada data grafik
      </div>
    );
  }

  return (
    <div
      className={clsx(
        `
        w-full rounded-2xl p-6
        bg-white/70 dark:bg-[#020617]/70
        backdrop-blur-md
        border border-gray-200/70 dark:border-white/10
        shadow-[0_10px_30px_rgba(0,0,0,0.08)]
        `,
        className
      )}
      style={{ height }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={safeData}>
          <defs>
            {/* Gradient turun ke bawah */}
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="60%" stopColor={color} stopOpacity={0.12} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>

            {/* Glow effect */}
            <filter id="softGlow">
              <feDropShadow
                dx="0"
                dy="4"
                stdDeviation="6"
                floodColor={color}
                floodOpacity="0.35"
              />
            </filter>
          </defs>

          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.08} />

          <XAxis
            dataKey={xKey}
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              borderRadius: "14px",
              border: "1px solid rgba(0,0,0,0.08)",
              backdropFilter: "blur(8px)",
            }}
          />

          {/* Area Gradient */}
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="none"
            fill="url(#areaGradient)"
          />

          {/* Line with glow */}
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
            filter="url(#softGlow)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}