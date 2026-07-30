// ===============================================
// apps\web\components\ui\charts\BarChartUsage.tsx
// ===============================================

"use client";

import {
  BarChart, Bar, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, LabelList
} from "recharts";

import { useEffect, useState, useMemo } from "react";

export default function BarChartUsage({ data }: { data: any[] }) {
  // ==========================================================
  // 1) DETEKSI DARK MODE langsung dari element <html>
  // ==========================================================
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const detectMode = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };

    // cek saat mount
    detectMode();

    // cek ulang jika class <html> berubah
    const observer = new MutationObserver(detectMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  // ==========================================================
  // 2) Paksa Re-Render grafik ketika mode berubah
  // ==========================================================
  const chartKey = isDark ? "chart-dark" : "chart-light";

  // ==========================================================
  // 3) Warna — langsung HEX tanpa CSS var (paling stabil)
  // ==========================================================
  const C = {
    text: isDark ? "#ffffff" : "#111111",
    grid: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)",
    bar1: isDark ? "#48c4b7" : "#0ea5e9",
    bar2: isDark ? "#3aa7c7" : "#38bdf8",
  };

  // ==========================================================
  // 4) Data: total 0 → tampil kecil (agar tetap kelihatan)
  // ==========================================================
  const dataset = useMemo(
    () =>
      (data ?? []).map((item: any) => {
        const t = Number(item.total ?? 0);
        return {
          ...item,
          total: t,
          display: t === 0 ? 0.1 : t,
        };
      }),
    [data]
  );

  // ==========================================================
  // 5) Dynamic Y-Axis — ruang atas + step nyaman
  // ==========================================================
  const maxVal = Math.max(...dataset.map((d: any) => d.display), 0);
  const top = maxVal + 1;
  const step = 1;
  const ticks = Array.from(
    { length: Math.ceil(top / step) + 2 },
    (_, i) => +(i * step).toFixed(1)
  ).filter((v) => v <= top);

  // ==========================================================
  // 6) FINAL CHART
  // ✦ outline-none & focus-none = hilang border putih di dark mode
  // ==========================================================
  return (
    <div className="w-full h-[320px] select-none outline-none focus:outline-none focus:ring-0">
      <ResponsiveContainer
        width="100%"
        height="100%"
        className="outline-none focus:outline-none"
        style={{ outline: "none" }}
      >
        <BarChart
          data={dataset}
          barSize={48}

          // === bar/grafik NAIK ke atas, ruang bawah luas ===
          margin={{
            top: 6,        // <= sedikit ruang atas
            bottom: 55,     // <= cukup besar biar label miring muat
            left: 0,
            right: 0,
          }}
        >

          <defs>
            <linearGradient id="glassBar" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={C.bar1} stopOpacity={0.55} />
              <stop offset="100%" stopColor={C.bar2} stopOpacity={0.82} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke={C.grid} vertical={false} />

          <YAxis
            tick={{ fill: C.text, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={30}
            domain={[0, top]}
            ticks={ticks}
            allowDecimals
          />

          <XAxis
            dataKey="nama"
            interval={0}
            axisLine={false}
            tickLine={false}

            // === Miringkan teks kategori ===
            tick={{
              fill: C.text,
              fontSize: 10,
              angle: -35,        // <= miring ke kiri (rekomendasi dashboard)
              textAnchor: "end", // <= tetap rapih & rapi ujung kanan
              dy: 12,             // <= geser sedikit turun biar ga mentok bar
            }}
          />

          <Tooltip
            contentStyle={{
              background: isDark
                ? "rgba(14,17,21,0.85)"
                : "rgba(255,255,255,0.85)",
              borderRadius: "12px",
              border: `1px solid ${C.grid}`,
              backdropFilter: "blur(8px)",
              color: C.text,
            }}
            wrapperStyle={{ outline: "none" }}
            cursor={{ fill: "transparent" }}
            formatter={(val: any, _: any, p: any) => [`${p.payload.total} perusahaan`, p.payload.nama]}
          />

          <Bar dataKey="display" fill="url(#glassBar)" radius={[6, 6, 3, 3]}>
            <LabelList
              dataKey="total"
              fill={C.text}
              fontSize={11}
              position="top"
            />
          </Bar>
          
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
