//======================================================
// D:\aruna\apps\web\components\ui\cards\SummaryCard.tsx
// SUPER PREMIUM TITAN 2026 — Summary Card (Left Vertical Accent)
//======================================================

"use client";

import React from "react";
import clsx from "clsx";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

/* ================= TYPES ================= */
type Accent =
  | "teal"
  | "blue"
  | "emerald"
  | "red"
  | "yellow"
  | "indigo"
  | "cyan"
  | "orange"
  | "amber";

type Variant = "default" | "solid" | "outline" | "glass";
type Tone = "neutral" | "success" | "warning" | "danger" | "info";

interface SummaryCardProps {
  icon?: React.ElementType | React.ReactNode;

  title?: string;
  label?: string;
  value: string | number;

  accent?: Accent;
  tone?: Tone;
  variant?: Variant;
  iconStyle?: "soft" | "solid" | "outline";

  description?: React.ReactNode;
  trend?: {
    value: string;
    direction: "up" | "down";
  };

  highlight?: boolean;
  onClick?: () => void;
}

/* ================= MAP ================= */
const toneMap: Record<Tone, Accent> = {
  neutral: "indigo",
  success: "emerald",
  warning: "amber",
  danger: "red",
  info: "cyan",
};

const accentMap: Record<
  Accent,
  {
    gradient: string;
    softBg: string;
    solidBg: string;
    text: string;
    ring: string;
  }
> = {
  teal: {
    gradient: "from-teal-500/80 to-teal-400/30",
    softBg: "bg-teal-500/15",
    solidBg: "bg-teal-600",
    text: "text-teal-600 dark:text-teal-300",
    ring: "group-hover:ring-teal-400/40",
  },
  blue: {
    gradient: "from-blue-500/80 to-blue-400/30",
    softBg: "bg-blue-500/15",
    solidBg: "bg-blue-600",
    text: "text-blue-600 dark:text-blue-300",
    ring: "group-hover:ring-blue-400/40",
  },
  emerald: {
    gradient: "from-emerald-500/80 to-emerald-400/30",
    softBg: "bg-emerald-500/15",
    solidBg: "bg-emerald-600",
    text: "text-emerald-600 dark:text-emerald-300",
    ring: "group-hover:ring-emerald-400/40",
  },
  red: {
    gradient: "from-rose-500/80 to-rose-400/30",
    softBg: "bg-red-500/15",
    solidBg: "bg-red-600",
    text: "text-red-600 dark:text-red-300",
    ring: "group-hover:ring-red-400/40",
  },
  yellow: {
    gradient: "from-yellow-500/80 to-yellow-400/30",
    softBg: "bg-yellow-500/15",
    solidBg: "bg-yellow-600",
    text: "text-yellow-600 dark:text-yellow-300",
    ring: "group-hover:ring-yellow-400/40",
  },
  indigo: {
    gradient: "from-indigo-500/80 to-indigo-400/30",
    softBg: "bg-indigo-500/15",
    solidBg: "bg-indigo-600",
    text: "text-indigo-600 dark:text-indigo-300",
    ring: "group-hover:ring-indigo-400/40",
  },
  cyan: {
    gradient: "from-cyan-500/80 to-cyan-400/30",
    softBg: "bg-cyan-500/15",
    solidBg: "bg-cyan-600",
    text: "text-cyan-600 dark:text-cyan-300",
    ring: "group-hover:ring-cyan-400/40",
  },
  orange: {
    gradient: "from-orange-500/80 to-orange-400/30",
    softBg: "bg-orange-500/15",
    solidBg: "bg-orange-600",
    text: "text-orange-600 dark:text-orange-300",
    ring: "group-hover:ring-orange-400/40",
  },
  amber: {
    gradient: "from-amber-500/80 to-amber-400/30",
    softBg: "bg-amber-500/15",
    solidBg: "bg-amber-600",
    text: "text-amber-600 dark:text-amber-300",
    ring: "group-hover:ring-amber-400/40",
  },
};

/* ================= COMPONENT ================= */
export default function SummaryCard({
  icon,
  title,
  label,
  value,
  accent,
  tone = "neutral",
  variant = "glass",
  iconStyle = "soft",
  description,
  trend,
  highlight,
  onClick,
}: SummaryCardProps) {
  const resolvedAccent = accent ?? toneMap[tone];
  const a = accentMap[resolvedAccent] ?? accentMap.indigo;
  const displayTitle = title ?? label ?? "";

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    const Icon = icon as React.ElementType;
    return <Icon size={22} strokeWidth={2} />;
  };

  return (
    <div
      onClick={onClick}
      className={clsx(
        `
        group relative overflow-hidden rounded-2xl p-5 pl-6
        backdrop-blur-md transition-all duration-300
        border cursor-pointer
        shadow-[0_8px_12px_rgba(0,0,0,0.08)]
        hover:shadow-[0_2px_24px_rgba(0,0,0,0.18)]
        hover:-translate-y-0.3
        `,
        {
          "bg-white/70 dark:bg-[#020617]/80 border-slate-200/70 dark:border-white/10":
            variant === "glass",
          "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800":
            variant === "default",
          "bg-transparent border-2 border-dashed border-neutral-300 dark:border-neutral-700":
            variant === "outline",
          [`${a.solidBg} text-white border-transparent`]: variant === "solid",
        },
        highlight && "ring-2 ring-offset-1 ring-indigo-400/50"
      )}
    >
      {/* LEFT VERTICAL TITAN ACCENT */}
      <span
        className={clsx(
          `
          pointer-events-none absolute top-0 left-0 h-full w-[4px]
          bg-gradient-to-b ${a.gradient}
          `
        )}
      />
      <span className="pointer-events-none absolute top-0 left-[4px] h-full w-px bg-black/5 dark:bg-white/10" />

      <div className="relative flex items-center gap-4">
        {/* ICON */}
        <div
          className={clsx(
            "flex items-center justify-center rounded-xl w-12 h-12 transition-transform group-hover:scale-110",
            {
              [`${a.softBg} ${a.text}`]: iconStyle === "soft",
              [`${a.solidBg} text-white`]: iconStyle === "solid",
              [`border-2 ${a.text}`]: iconStyle === "outline",
            }
          )}
        >
          {renderIcon()}
        </div>

        {/* CONTENT */}
        <div className="flex-1 space-y-0.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {displayTitle}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xl font-bold leading-tight">{value}</span>

            {trend && (
              <span
                className={clsx(
                  "flex items-center gap-0.5 text-xs font-semibold",
                  trend.direction === "up"
                    ? "text-emerald-500"
                    : "text-rose-500"
                )}
              >
                {trend.direction === "up" ? (
                  <ArrowUpRight size={14} />
                ) : (
                  <ArrowDownRight size={14} />
                )}
                {trend.value}
              </span>
            )}
          </div>

          {description && (
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}