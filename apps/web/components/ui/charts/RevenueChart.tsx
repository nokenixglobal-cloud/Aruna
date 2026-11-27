//===============================================
// apps/web/components/ui/charts/RevenueChart.tsx
//===============================================

"use client";

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CircleDollarSign,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

// ==========================================================
// TYPES
// ==========================================================

export interface RevenueChartItem {
  label: string;
  value: number;
}

interface RevenueChartProps {
  data?: RevenueChartItem[];
  title?: string;
  description?: string;
  loading?: boolean;
  currency?: boolean;
  unitLabel?: string;
}

// ==========================================================
// FORMATTERS
// ==========================================================

function formatCurrency(
  value: number,
): string {
  return new Intl.NumberFormat(
    "id-ID",
    {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    },
  ).format(value);
}

function formatNumber(
  value: number,
): string {
  return new Intl.NumberFormat(
    "id-ID",
    {
      maximumFractionDigits: 0,
    },
  ).format(value);
}

function formatCompactCurrency(
  value: number,
): string {
  const amount = Math.abs(value);

  if (amount >= 1_000_000_000) {
    return `Rp ${(value / 1_000_000_000)
      .toFixed(1)
      .replace(".0", "")} M`;
  }

  if (amount >= 1_000_000) {
    return `Rp ${(value / 1_000_000)
      .toFixed(1)
      .replace(".0", "")} jt`;
  }

  if (amount >= 1_000) {
    return `Rp ${(value / 1_000)
      .toFixed(1)
      .replace(".0", "")} rb`;
  }

  return `Rp ${formatNumber(value)}`;
}

// ==========================================================
// HELPERS
// ==========================================================

function buildSmoothPath(
  points: Array<{
    x: number;
    y: number;
  }>,
) {
  if (!points.length) {
    return "";
  }

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path =
    `M ${points[0].x} ${points[0].y}`;

  for (
    let index = 0;
    index < points.length - 1;
    index++
  ) {
    const current =
      points[index];

    const next =
      points[index + 1];

    const controlX =
      (current.x + next.x) / 2;

    path +=
      ` C ${controlX} ${current.y}, ` +
      `${controlX} ${next.y}, ` +
      `${next.x} ${next.y}`;
  }

  return path;
}

// ==========================================================
// REVENUE CHART
// ==========================================================

export default function RevenueChart({
  data = [],
  title = "Grafik Pendapatan",
  description =
    "Ringkasan pendapatan berdasarkan periode.",
  loading = false,
  currency = true,
  unitLabel = "Periode",
}: RevenueChartProps) {
  const [
    activeIndex,
    setActiveIndex,
  ] = useState<number | null>(
    null,
  );

  // ========================================================
  // NORMALIZE
  // ========================================================

  const normalizedData =
    useMemo<RevenueChartItem[]>(
      () => {
        if (!Array.isArray(data)) {
          return [];
        }

        return data.map(
          (item) => {
            const value =
              Number(
                item?.value ?? 0,
              );

            return {
              label:
                String(
                  item?.label ?? "-",
                ),
              value:
                Number.isFinite(
                  value,
                )
                  ? value
                  : 0,
            };
          },
        );
      },
      [data],
    );

  // ========================================================
  // ANALYTICS
  // ========================================================

  const analytics =
    useMemo(() => {
      if (
        normalizedData.length ===
        0
      ) {
        return {
          total: 0,
          average: 0,
          highest: 0,
          lowest: 0,
          change: 0,
          positive: true,
        };
      }

      const values =
        normalizedData.map(
          (item) => item.value,
        );

      const total =
        values.reduce(
          (sum, value) =>
            sum + value,
          0,
        );

      const average =
        total / values.length;

      const highest =
        Math.max(...values);

      const lowest =
        Math.min(...values);

      const first =
        values[0] ?? 0;

      const last =
        values[values.length - 1] ??
        0;

      const change =
        first === 0
          ? last === 0
            ? 0
            : 100
          : ((last - first) /
              Math.abs(first)) *
            100;

      return {
        total,
        average,
        highest,
        lowest,
        change,
        positive: change >= 0,
      };
    }, [normalizedData]);

  // ========================================================
  // CHART GEOMETRY
  // ========================================================

  const chart = useMemo(() => {
    const width = 1000;
    const height = 340;

    const paddingLeft = 12;
    const paddingRight = 12;
    const paddingTop = 24;
    const paddingBottom = 42;

    const innerWidth =
      width -
      paddingLeft -
      paddingRight;

    const innerHeight =
      height -
      paddingTop -
      paddingBottom;

    const values =
      normalizedData.map(
        (item) => item.value,
      );

    const rawMax =
      Math.max(...values, 0);

    const rawMin =
      Math.min(...values, 0);

    const range =
      rawMax - rawMin || 1;

    const max =
      rawMax +
      range * 0.12;

    const min =
      Math.min(
        0,
        rawMin - range * 0.08,
      );

    const chartRange =
      max - min || 1;

    const points =
      normalizedData.map(
        (item, index) => {
          const ratio =
            normalizedData.length === 1
              ? 0.5
              : index /
                (normalizedData.length - 1);

          const x =
            paddingLeft +
            ratio * innerWidth;

          const valueRatio =
            (item.value - min) /
            chartRange;

          const y =
            paddingTop +
            (1 - valueRatio) *
              innerHeight;

          return {
            ...item,
            x,
            y,
          };
        },
      );

    const linePath =
      buildSmoothPath(points);

    const firstPoint =
      points[0];

    const lastPoint =
      points[points.length - 1];

    const baseline =
      height - paddingBottom;

    const areaPath =
      points.length > 0
        ? `${linePath} L ${
            lastPoint?.x ?? width
          } ${baseline} L ${
            firstPoint?.x ?? 0
          } ${baseline} Z`
        : "";

    const gridY =
      [0, 0.25, 0.5, 0.75, 1].map(
        (ratio) => {
          const y =
            paddingTop +
            ratio * innerHeight;

          const value =
            max -
            ratio * chartRange;

          return {
            y,
            value,
          };
        },
      );

    return {
      width,
      height,
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingBottom,
      baseline,
      points,
      linePath,
      areaPath,
      gridY,
      max,
      min,
    };
  }, [normalizedData]);

  // ========================================================
  // FORMAT
  // ========================================================

  const formatValue = (
    value: number,
  ) =>
    currency
      ? formatCurrency(value)
      : formatNumber(value);

  const formatCompact =
    (value: number) =>
      currency
        ? formatCompactCurrency(
            value,
          )
        : formatNumber(value);

  // ========================================================
  // RENDER
  // ========================================================

  return (
    <section
      className="
        group
        relative
        overflow-hidden
        rounded-[30px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        shadow-[0_18px_60px_rgba(15,23,42,0.06)]
        transition-all
        duration-500
        hover:shadow-[0_24px_80px_rgba(15,23,42,0.10)]
      "
    >
      {/* ==================================================
          AMBIENT LIGHT
      ================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -right-32
          -top-32
          h-80
          w-80
          rounded-full
          bg-[var(--brand-primary-soft)]
          opacity-70
          blur-[90px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -bottom-32
          left-[30%]
          h-64
          w-64
          rounded-full
          bg-[color-mix(in_srgb,var(--primary)_5%,transparent)]
          blur-[80px]
        "
      />

      {/* ==================================================
          TOP EDGE
      ================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-x-0
          top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[var(--primary)]
          to-transparent
          opacity-40
        "
      />

      <div className="relative z-10 p-6 sm:p-7">
        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            flex
            flex-col
            gap-5
            lg:flex-row
            lg:items-start
            lg:justify-between
          "
        >
          <div className="flex min-w-0 items-start gap-4">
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
                text-[var(--brand-primary)]
                shadow-sm
              "
            >
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-br
                  from-white/20
                  to-transparent
                "
              />

              <BarChart3
                size={21}
                strokeWidth={2}
                className="relative"
              />
            </div>

            <div className="min-w-0">
              <div
                className="
                  flex
                  items-center
                  gap-2
                "
              >
                <span
                  className="
                    text-[10px]
                    font-black
                    uppercase
                    tracking-[0.2em]
                    text-[var(--primary)]
                  "
                >
                  Revenue Intelligence
                </span>

                <span
                  className="
                    hidden
                    h-1
                    w-1
                    rounded-full
                    bg-[var(--primary)]
                    sm:block
                  "
                />

                <span
                  className="
                    hidden
                    text-[10px]
                    font-medium
                    text-[var(--text-soft)]
                    sm:block
                  "
                >
                  {unitLabel}
                </span>
              </div>

              <h3
                className="
                  mt-1.5
                  text-lg
                  font-black
                  tracking-[-0.025em]
                  text-[var(--fg)]
                  sm:text-xl
                "
              >
                {title}
              </h3>

              <p
                className="
                  mt-1
                  max-w-xl
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {description}
              </p>
            </div>
          </div>

          {/* STATUS */}

          {!loading &&
            normalizedData.length >
              0 && (
              <div
                className={`
                  inline-flex
                  w-fit
                  shrink-0
                  items-center
                  gap-2
                  rounded-full
                  border
                  px-3
                  py-1.5
                  text-[10px]
                  font-bold
                  ${
                    analytics.positive
                      ? `
                        border-emerald-500/15
                        bg-emerald-500/8
                        text-emerald-600
                        dark:text-emerald-400
                      `
                      : `
                        border-rose-500/15
                        bg-rose-500/8
                        text-rose-600
                        dark:text-rose-400
                      `
                  }
                `}
              >
                {analytics.positive ? (
                  <ArrowUpRight
                    size={13}
                  />
                ) : (
                  <ArrowDownRight
                    size={13}
                  />
                )}

                {Math.abs(
                  analytics.change,
                ).toFixed(1)}
                %

                <span
                  className="
                    font-medium
                    opacity-70
                  "
                >
                  vs awal
                </span>
              </div>
            )}
        </div>

        {/* ==================================================
            HERO METRICS
        ================================================== */}

        {!loading &&
          normalizedData.length >
            0 && (
            <div
              className="
                mt-7
                grid
                grid-cols-1
                gap-3
                sm:grid-cols-3
              "
            >
              {/* TOTAL */}

              <div
                className="
                  relative
                  overflow-hidden
                  rounded-[22px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                  sm:col-span-1
                "
              >
                <div
                  className="
                    pointer-events-none
                    absolute
                    -right-8
                    -top-8
                    h-20
                    w-20
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    blur-2xl
                  "
                />

                <div
                  className="
                    relative
                    flex
                    items-center
                    gap-3
                  "
                >
                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                    "
                  >
                    <CircleDollarSign
                      size={17}
                    />
                  </div>

                  <div className="min-w-0">
                    <p
                      className="
                        text-[9px]
                        font-bold
                        uppercase
                        tracking-[0.14em]
                        text-[var(--text-soft)]
                      "
                    >
                      Total Pendapatan
                    </p>

                    <p
                      className="
                        mt-1
                        truncate
                        text-base
                        font-black
                        tracking-tight
                        text-[var(--fg)]
                        sm:text-lg
                      "
                    >
                      {formatValue(
                        analytics.total,
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* AVERAGE */}

              <div
                className="
                  rounded-[22px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Rata-rata
                </p>

                <p
                  className="
                    mt-2
                    truncate
                    text-sm
                    font-black
                    text-[var(--fg)]
                    sm:text-base
                  "
                >
                  {formatValue(
                    analytics.average,
                  )}
                </p>

                <div
                  className="
                    mt-1
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  per {unitLabel.toLowerCase()}
                </div>
              </div>

              {/* PEAK */}

              <div
                className="
                  rounded-[22px]
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Peak Revenue
                </p>

                <p
                  className="
                    mt-2
                    truncate
                    text-sm
                    font-black
                    text-[var(--fg)]
                    sm:text-base
                  "
                >
                  {formatValue(
                    analytics.highest,
                  )}
                </p>

                <div
                  className="
                    mt-1
                    text-[10px]
                    text-[var(--text-soft)]
                  "
                >
                  nilai tertinggi
                </div>
              </div>
            </div>
          )}

        {/* ==================================================
            CHART
        ================================================== */}

        <div
          className="
            relative
            mt-7
          "
        >
          {loading ? (
            <ChartSkeleton />
          ) : normalizedData.length ===
            0 ? (
            <EmptyChart />
          ) : (
            <div className="relative">
              {/* Y LABELS */}

              <div
                className="
                  pointer-events-none
                  absolute
                  left-0
                  top-0
                  z-10
                  flex
                  h-[calc(100%-42px)]
                  w-14
                  flex-col
                  justify-between
                  py-2
                "
              >
                {chart.gridY.map(
                  (
                    grid,
                    index,
                  ) => (
                    <span
                      key={index}
                      className="
                        text-right
                        text-[9px]
                        font-medium
                        text-[var(--text-soft)]
                        opacity-70
                      "
                    >
                      {formatCompact(
                        grid.value,
                      )}
                    </span>
                  ),
                )}
              </div>

              <div
                className="
                  relative
                  ml-16
                  overflow-visible
                "
              >
                <svg
                  viewBox={`
                    0 0
                    ${chart.width}
                    ${chart.height}
                  `}
                  preserveAspectRatio="none"
                  className="
                    h-[300px]
                    w-full
                    overflow-visible
                  "
                  onMouseLeave={() =>
                    setActiveIndex(
                      null,
                    )
                  }
                >
                  <defs>
                    {/* AREA GRADIENT */}

                    <linearGradient
                      id="revenue-area-gradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--primary)"
                        stopOpacity="0.30"
                      />

                      <stop
                        offset="55%"
                        stopColor="var(--primary)"
                        stopOpacity="0.10"
                      />

                      <stop
                        offset="100%"
                        stopColor="var(--primary)"
                        stopOpacity="0"
                      />
                    </linearGradient>

                    {/* LINE GRADIENT */}

                    <linearGradient
                      id="revenue-line-gradient"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--primary)"
                      />

                      <stop
                        offset="100%"
                        stopColor="var(--accent)"
                      />
                    </linearGradient>

                    {/* GLOW */}

                    <filter
                      id="revenue-line-glow"
                      x="-30%"
                      y="-30%"
                      width="160%"
                      height="160%"
                    >
                      <feGaussianBlur
                        stdDeviation="5"
                        result="blur"
                      />

                      <feMerge>
                        <feMergeNode
                          in="blur"
                        />

                        <feMergeNode
                          in="SourceGraphic"
                        />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* GRID */}

                  {chart.gridY.map(
                    (
                      grid,
                      index,
                    ) => (
                      <line
                        key={index}
                        x1={
                          chart.paddingLeft
                        }
                        x2={
                          chart.width -
                          chart.paddingRight
                        }
                        y1={grid.y}
                        y2={grid.y}
                        stroke="var(--border-soft)"
                        strokeOpacity={
                          index === 4
                            ? 0.65
                            : 0.35
                        }
                        strokeDasharray={
                          index === 4
                            ? undefined
                            : "4 8"
                        }
                      />
                    ),
                  )}

                  {/* AREA */}

                  <path
                    d={chart.areaPath}
                    fill="url(#revenue-area-gradient)"
                  />

                  {/* GLOW LINE */}

                  <path
                    d={chart.linePath}
                    fill="none"
                    stroke="var(--primary)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.12"
                    filter="url(#revenue-line-glow)"
                  />

                  {/* MAIN LINE */}

                  <path
                    d={chart.linePath}
                    fill="none"
                    stroke="url(#revenue-line-gradient)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* POINTS */}

                  {chart.points.map(
                    (
                      point,
                      index,
                    ) => {
                      const active =
                        activeIndex ===
                        index;

                      return (
                        <g
                          key={`${point.label}-${index}`}
                          onMouseEnter={() =>
                            setActiveIndex(
                              index,
                            )
                          }
                          className="cursor-pointer"
                        >
                          {/* HIT AREA */}

                          <circle
                            cx={point.x}
                            cy={point.y}
                            r="18"
                            fill="transparent"
                          />

                          {/* ACTIVE RING */}

                          {active && (
                            <circle
                              cx={
                                point.x
                              }
                              cy={
                                point.y
                              }
                              r="9"
                              fill="var(--card)"
                              stroke="var(--primary)"
                              strokeWidth="3"
                            />
                          )}

                          {/* POINT */}

                          <circle
                            cx={
                              point.x
                            }
                            cy={
                              point.y
                            }
                            r={
                              active
                                ? 4.5
                                : 3
                            }
                            fill="var(--card)"
                            stroke="var(--primary)"
                            strokeWidth="2"
                            className="
                              transition-all
                              duration-200
                            "
                          />
                        </g>
                      );
                    },
                  )}
                </svg>

                {/* ==================================================
                    TOOLTIP
                ================================================== */}

                {activeIndex !==
                  null &&
                  chart.points[
                    activeIndex
                  ] && (
                    <div
                      className="
                        pointer-events-none
                        absolute
                        z-30
                        -translate-x-1/2
                        -translate-y-full
                        pb-3
                      "
                      style={{
                        left: `${
                          chart.points[
                            activeIndex
                          ].x /
                          chart.width *
                          100
                        }%`,
                        top: `${
                          chart.points[
                            activeIndex
                          ].y /
                          chart.height *
                          100
                        }%`,
                      }}
                    >
                      <div
                        className="
                          min-w-[150px]
                          rounded-2xl
                          border
                          border-[var(--border-soft)]
                          bg-[var(--card)]
                          px-3.5
                          py-3
                          shadow-[0_18px_50px_rgba(15,23,42,0.18)]
                          backdrop-blur-xl
                        "
                      >
                        <div
                          className="
                            text-[9px]
                            font-bold
                            uppercase
                            tracking-[0.12em]
                            text-[var(--text-soft)]
                          "
                        >
                          {
                            chart.points[
                              activeIndex
                            ].label
                          }
                        </div>

                        <div
                          className="
                            mt-1
                            text-sm
                            font-black
                            text-[var(--fg)]
                          "
                        >
                          {formatValue(
                            chart.points[
                              activeIndex
                            ].value,
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                {/* X LABELS */}

                <div
                  className="
                    mt-2
                    grid
                    grid-flow-col
                    auto-cols-fr
                  "
                >
                  {normalizedData.map(
                    (
                      item,
                      index,
                    ) => (
                      <button
                        key={`${item.label}-label-${index}`}
                        type="button"
                        onMouseEnter={() =>
                          setActiveIndex(
                            index,
                          )
                        }
                        className="
                          min-w-0
                          truncate
                          px-1
                          text-center
                          text-[9px]
                          font-semibold
                          text-[var(--text-soft)]
                          transition-colors
                          hover:text-[var(--fg)]
                        "
                        title={
                          item.label
                        }
                      >
                        {item.label}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ==================================================
            FOOTER
        ================================================== */}

        {!loading &&
          normalizedData.length >
            0 && (
            <div
              className="
                mt-5
                flex
                flex-col
                gap-3
                border-t
                border-[var(--border-soft)]
                pt-4
                sm:flex-row
                sm:items-center
                sm:justify-between
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                <Activity
                  size={13}
                  className="text-[var(--primary)]"
                />

                <span>
                  {normalizedData.length}{" "}
                  {unitLabel.toLowerCase()}{" "}
                  terpantau
                </span>
              </div>

              <div
                className="
                  flex
                  items-center
                  gap-2
                  text-[10px]
                  font-medium
                  text-[var(--text-soft)]
                "
              >
                <span>
                  Low
                </span>

                <span
                  className="
                    h-1
                    w-12
                    rounded-full
                    bg-gradient-to-r
                    from-[var(--surface-soft)]
                    to-[var(--primary)]
                  "
                />

                <span>
                  Peak
                </span>
              </div>
            </div>
          )}
      </div>
    </section>
  );
}

// =====================================================
// SKELETON
// =====================================================

function ChartSkeleton() {
  const heights = [
    38,
    52,
    46,
    74,
    58,
    68,
    50,
  ];

  return (
    <div
      className="
        h-[300px]
        animate-pulse
        rounded-[24px]
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-6
      "
    >
      <div
        className="
          flex
          h-full
          items-end
          gap-4
        "
      >
        {heights.map(
          (
            height,
            index,
          ) => (
            <div
              key={index}
              className="
                flex
                h-full
                flex-1
                items-end
              "
            >
              <div
                className="
                  w-full
                  rounded-t-[14px]
                  bg-[var(--border-soft)]
                "
                style={{
                  height: `${height}%`,
                }}
              />
            </div>
          ),
        )}
      </div>
    </div>
  );
}

// =====================================================
// EMPTY
// =====================================================

function EmptyChart() {
  return (
    <div
      className="
        flex
        h-[300px]
        flex-col
        items-center
        justify-center
        rounded-[24px]
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        px-4
        text-center
      "
    >
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          bg-[var(--brand-primary-soft)]
          text-[var(--brand-primary)]
        "
      >
        <BarChart3
          size={22}
        />
      </div>

      <p
        className="
          mt-4
          text-sm
          font-black
          text-[var(--fg)]
        "
      >
        Belum ada data pendapatan
      </p>

      <p
        className="
          mt-1.5
          max-w-xs
          text-xs
          leading-5
          text-[var(--text-soft)]
        "
      >
        Grafik akan muncul setelah
        terdapat transaksi pada
        workspace ini.
      </p>
    </div>
  );
}
