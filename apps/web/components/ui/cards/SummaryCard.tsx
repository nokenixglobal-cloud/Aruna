//=============================================
// apps/web/components/ui/cards/SummaryCard.tsx
//=============================================

"use client";

import React from "react";
import clsx from "clsx";
import {
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

type Accent =
  | "primary"
  | "teal"
  | "blue"
  | "emerald"
  | "red"
  | "yellow"
  | "indigo"
  | "cyan"
  | "orange"
  | "amber";

type Variant =
  | "default"
  | "solid"
  | "outline"
  | "glass";

type Tone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

interface SummaryCardProps {
  icon?: React.ElementType | React.ReactNode;

  title?: string;
  label?: string;
  value: string | number;

  accent?: Accent;
  tone?: Tone;

  variant?: Variant;

  iconStyle?:
    | "soft"
    | "solid"
    | "outline";

  description?: React.ReactNode;

  trend?: {
    value: string;
    direction: "up" | "down";
  };

  highlight?: boolean;

  onClick?: () => void;
}

/* =====================================================
   TONE → ACCENT
===================================================== */

const toneMap: Record<
  Tone,
  Accent
> = {
  neutral: "primary",
  success: "emerald",
  warning: "amber",
  danger: "red",
  info: "cyan",
};

/* =====================================================
   THEME COLOR CONFIG
===================================================== */

const accentMap: Record<
  Accent,
  {
    color: string;
    soft: string;
    gradient: string;
  }
> = {
  /*
   * PRIMARY
   * Mengikuti warna yang dipilih user
   * melalui ThemeProvider.
   */

  primary: {
    color: "var(--primary)",
    soft: "var(--brand-primary-soft)",
    gradient:
      "linear-gradient(to bottom, var(--primary), var(--accent))",
  },

  /*
   * SEMANTIC / OPTIONAL ACCENTS
   */

  teal: {
    color: "#0d9488",
    soft: "rgba(13,148,136,0.14)",
    gradient:
      "linear-gradient(to bottom, #14b8a6, #2dd4bf)",
  },

  blue: {
    color: "#2563eb",
    soft: "rgba(37,99,235,0.14)",
    gradient:
      "linear-gradient(to bottom, #3b82f6, #60a5fa)",
  },

  emerald: {
    color: "var(--success)",
    soft: "color-mix(in srgb, var(--success) 14%, transparent)",
    gradient:
      "linear-gradient(to bottom, var(--success), #6ee7b7)",
  },

  red: {
    color: "var(--danger)",
    soft: "color-mix(in srgb, var(--danger) 14%, transparent)",
    gradient:
      "linear-gradient(to bottom, var(--danger), #fca5a5)",
  },

  yellow: {
    color: "#ca8a04",
    soft: "rgba(202,138,4,0.14)",
    gradient:
      "linear-gradient(to bottom, #eab308, #fde047)",
  },

  indigo: {
    color: "#4f46e5",
    soft: "rgba(79,70,229,0.14)",
    gradient:
      "linear-gradient(to bottom, #6366f1, #a5b4fc)",
  },

  cyan: {
    color: "var(--info)",
    soft: "color-mix(in srgb, var(--info) 14%, transparent)",
    gradient:
      "linear-gradient(to bottom, var(--info), #67e8f9)",
  },

  orange: {
    color: "#ea580c",
    soft: "rgba(234,88,12,0.14)",
    gradient:
      "linear-gradient(to bottom, #f97316, #fdba74)",
  },

  amber: {
    color: "var(--warning)",
    soft: "color-mix(in srgb, var(--warning) 14%, transparent)",
    gradient:
      "linear-gradient(to bottom, var(--warning), #fcd34d)",
  },
};

/* =====================================================
   COMPONENT
===================================================== */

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

  const resolvedAccent =
    accent ??
    toneMap[tone];

  const theme =
    accentMap[
      resolvedAccent
    ] ?? accentMap.primary;

  const displayTitle =
    title ??
    label ??
    "";

  /* ===================================================
     ICON
  =================================================== */

  const renderIcon = () => {
    if (!icon) {
      return null;
    }

    if (
      React.isValidElement(icon)
    ) {
      return icon;
    }

    const Icon =
      icon as React.ElementType;

    return (
      <Icon
        size={22}
        strokeWidth={2}
      />
    );
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      onClick={onClick}
      role={
        onClick
          ? "button"
          : undefined
      }
      tabIndex={
        onClick
          ? 0
          : undefined
      }
      onKeyDown={(event) => {
        if (
          !onClick
        ) {
          return;
        }

        if (
          event.key ===
            "Enter" ||
          event.key ===
            " "
        ) {
          event.preventDefault();
          onClick();
        }
      }}
      className={clsx(
        `
          group
          relative
          overflow-hidden
          rounded-2xl
          border
          p-5
          pl-6
          backdrop-blur-md
          transition-all
          duration-300
          shadow-[0_8px_12px_rgba(0,0,0,0.08)]
          hover:-translate-y-0.5
          hover:shadow-[0_2px_24px_rgba(0,0,0,0.18)]
        `,

        onClick &&
          `
            cursor-pointer
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-[var(--primary)]
            focus-visible:ring-offset-2
            focus-visible:ring-offset-[var(--bg)]
          `,

        variant ===
          "glass" &&
          `
            bg-[var(--surface)]
            border-[var(--border-soft)]
          `,

        variant ===
          "default" &&
          `
            bg-[var(--card)]
            border-[var(--border)]
          `,

        variant ===
          "outline" &&
          `
            bg-transparent
            border-2
            border-dashed
            border-[var(--border)]
          `,

        variant ===
          "solid" &&
          `
            text-white
            border-transparent
          `,

        highlight &&
          `
            ring-2
            ring-[var(--primary)]
            ring-offset-1
            ring-offset-[var(--bg)]
          `,
      )}

      /*
       * Solid background mengikuti
       * warna theme aktif.
       */
      style={
        variant === "solid"
          ? {
              background:
                theme.color,
            }
          : undefined
      }
    >

      {/* =================================================
          LEFT TITAN ACCENT
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          left-0
          top-0
          h-full
          w-[4px]
        "
        style={{
          background:
            theme.gradient,
        }}
      />

      <span
        className="
          pointer-events-none
          absolute
          left-[4px]
          top-0
          h-full
          w-px
          bg-black/5
          dark:bg-white/10
        "
      />

      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
          gap-4
        "
      >

        {/* =================================================
            ICON
        ================================================= */}

        <div
          className={clsx(
            `
              flex
              h-12
              w-12
              shrink-0
              items-center
              justify-center
              rounded-xl
              transition-transform
              duration-300
              group-hover:scale-110
            `,

            iconStyle ===
              "soft" &&
              `
                text-[var(--primary)]
              `,

            iconStyle ===
              "solid" &&
              `
                text-white
              `,

            iconStyle ===
              "outline" &&
              `
                border-2
              `,
          )}
          style={{
            background:
              iconStyle ===
              "soft"
                ? theme.soft
                : iconStyle ===
                    "solid"
                  ? theme.color
                  : "transparent",

            borderColor:
              iconStyle ===
              "outline"
                ? theme.color
                : undefined,

            color:
              iconStyle ===
              "outline"
                ? theme.color
                : undefined,
          }}
        >
          {renderIcon()}
        </div>

        {/* =================================================
            TEXT CONTENT
        ================================================= */}

        <div
          className="
            min-w-0
            flex-1
            space-y-0.5
          "
        >

          {/* TITLE */}

          <div
            className="
              truncate
              text-[11px]
              font-semibold
              uppercase
              tracking-wider
              text-[var(--text-soft)]
            "
          >
            {displayTitle}
          </div>

          {/* VALUE + TREND */}

          <div
            className="
              flex
              items-center
              gap-2
            "
          >

            <span
              className={clsx(
                `
                  text-xl
                  font-bold
                  leading-tight
                `,
                variant ===
                  "solid"
                  ? "text-white"
                  : "text-[var(--fg)]",
              )}
            >
              {value}
            </span>

            {trend && (
              <span
                className={clsx(
                  `
                    flex
                    items-center
                    gap-0.5
                    text-xs
                    font-semibold
                  `,

                  trend.direction ===
                    "up"
                    ? "text-[var(--success)]"
                    : "text-[var(--danger)]",
                )}
              >
                {trend.direction ===
                "up" ? (
                  <ArrowUpRight
                    size={14}
                  />
                ) : (
                  <ArrowDownRight
                    size={14}
                  />
                )}

                {trend.value}
              </span>
            )}

          </div>

          {/* DESCRIPTION */}

          {description && (
            <div
              className={clsx(
                `
                  text-xs
                `,
                variant ===
                  "solid"
                  ? "text-white/70"
                  : "text-[var(--text-soft)]",
              )}
            >
              {description}
            </div>
          )}

        </div>

      </div>

      {/* =================================================
          PREMIUM HOVER GLOW
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          -right-16
          -top-16
          h-32
          w-32
          rounded-full
          opacity-0
          blur-3xl
          transition-opacity
          duration-500
          group-hover:opacity-100
        "
        style={{
          background:
            theme.color,
        }}
      />

    </div>
  );
}