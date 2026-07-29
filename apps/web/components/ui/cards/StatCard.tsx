//===================================================
// components/ui/cards/StatCard.tsx
// SUPER PREMIUM TITAN 2026 — Vertical Executive Accent
//===================================================

"use client";

import clsx from "clsx";
import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

/* ================= TYPES ================= */
type StatVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "governance"
  | "leadership";

type StatSize = "sm" | "md" | "lg";

interface StatCardProps {
  title: string;
  value: string | number;
  note?: string;

  variant?: StatVariant;
  color?: string;

  icon?: React.ElementType | React.ReactNode;

  size?: StatSize;
  trend?: "up" | "down";
  trendValue?: string | number;
  className?: string;
}

/* ================= SIZE SYSTEM ================= */
const SIZE_MAP: Record<
  StatSize,
  { title: string; value: string; note: string; icon: string }
> = {
  sm: { title: "text-xs", value: "text-xl", note: "text-xs", icon: "text-sm" },
  md: { title: "text-sm", value: "text-2xl", note: "text-sm", icon: "text-base" },
  lg: { title: "text-sm", value: "text-3xl", note: "text-sm", icon: "text-lg" },
};

/* ================= SEMANTIC COLOR ================= */
const VARIANT_MAP: Record<StatVariant, string> = {
  neutral: "text-indigo-600 dark:text-indigo-400",
  success: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-rose-600 dark:text-rose-400",
  info: "text-cyan-600 dark:text-cyan-400",
  governance: "text-teal-600 dark:text-teal-400",
  leadership: "text-violet-600 dark:text-violet-400",
};

/* ================= VERTICAL TITAN ACCENT ================= */
const ACCENT_MAP: Record<StatVariant, string> = {
  neutral: "from-indigo-500/80 to-indigo-400/30",
  success: "from-emerald-500/80 to-emerald-400/30",
  warning: "from-amber-500/80 to-amber-400/30",
  danger: "from-rose-500/80 to-rose-400/30",
  info: "from-cyan-500/80 to-cyan-400/30",
  governance: "from-teal-500/80 to-teal-400/30",
  leadership: "from-violet-500/80 to-violet-400/30",
};

function autoDetectVariant(value: string | number): StatVariant {
  if (typeof value === "number") {
    if (value < 0) return "danger";
    if (value === 0) return "warning";
    return "success";
  }
  return "neutral";
}

/* ================= ICON RENDERER ================= */
function renderIcon(icon: StatCardProps["icon"], sizeClass: string) {
  if (!icon) return null;

  if (React.isValidElement<{ className?: string }>(icon)) {
    return React.cloneElement(icon, {
      className: clsx(icon.props.className, sizeClass),
    });
  }

  if (typeof icon === "function") {
    return React.createElement(icon as any, { className: sizeClass });
  }

  return null;
}

/* ================= COMPONENT ================= */
export default function StatCard({
  title,
  value,
  note,
  variant,
  color,
  icon,
  size = "md",
  trend,
  trendValue,
  className,
}: StatCardProps) {
  const semanticVariant = variant ?? autoDetectVariant(value);
  const valueColor = color || VARIANT_MAP[semanticVariant];
  const accentGradient = ACCENT_MAP[semanticVariant];
  const styles = SIZE_MAP[size];

  return (
    <div
      className={clsx(
        `
        group relative overflow-hidden rounded-2xl p-6 pl-7
        backdrop-blur-md transition-all duration-300
        bg-white/70 dark:bg-[#020617]/80
        border border-slate-200/70 dark:border-white/10
        shadow-[0_8px_24px_rgba(0,0,0,0.08)]
        hover:shadow-[0_2px_36px_rgba(0,0,0,0.18)]
        hover:-translate-y-0.1
        `,
        className
      )}
    >
      {/* PLATINUM MATERIAL HEADER */}
      <span
        className={clsx(
          `
          pointer-events-none absolute top-0 left-0 h-[4px] w-full
          bg-gradient-to-r ${accentGradient}
          `
        )}
      />
      <span
        className="
          pointer-events-none absolute top-[4px] left-0 h-px w-full
          bg-black/5 dark:bg-white/10
        "
      />

      <div className="relative space-y-2">
        {/* TITLE + ICON */}
        <div
          className={clsx(
            "flex items-center gap-2",
            styles.title,
            "text-slate-600 dark:text-slate-400"
          )}
        >
          {renderIcon(
            icon,
            clsx(styles.icon, "opacity-80 group-hover:opacity-100 transition")
          )}
          <span>{title}</span>
        </div>

        {/* VALUE */}
        <div className={clsx(styles.value, "font-bold tracking-tight", valueColor)}>
          {value}
        </div>

        {/* TREND */}
        {trend && trendValue && (
          <div
            className={clsx(
              "flex items-center gap-1 text-sm font-medium",
              trend === "up"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            )}
          >
            {trend === "up" && <TrendingUp className="w-4 h-4" />}
            {trend === "down" && <TrendingDown className="w-4 h-4" />}
            <span>{trendValue}</span>
          </div>
        )}

        {/* NOTE */}
        {note && (
          <div
            className={clsx(
              styles.note,
              "text-slate-500 dark:text-slate-400 leading-snug"
            )}
          >
            {note}
          </div>
        )}
      </div>
    </div>
  );
}