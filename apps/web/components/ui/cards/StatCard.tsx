//==========================================
// apps/web/components/ui/cards/StatCard.tsx
//==========================================

"use client";

import clsx from "clsx";
import React from "react";
import {
  TrendingUp,
  TrendingDown,
} from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

type StatVariant =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "governance"
  | "leadership";

type StatSize =
  | "sm"
  | "md"
  | "lg";

interface StatCardProps {
  change?: string;

  title: string;

  value: string | number;

  note?: string;

  variant?: StatVariant;

  /**
   * Custom color.
   *
   * Contoh:
   * "#3B82F6"
   * "var(--primary)"
   * "var(--success)"
   */
  color?: string;

  icon?:
    | React.ElementType
    | React.ReactNode;

  size?: StatSize;

  trend?:
    | "up"
    | "down";

  trendValue?:
    | string
    | number;

  className?: string;
}

/* =====================================================
   SIZE SYSTEM
===================================================== */

const SIZE_MAP: Record<
  StatSize,
  {
    title: string;
    value: string;
    note: string;
    icon: string;
  }
> = {
  sm: {
    title: "text-xs",
    value: "text-xl",
    note: "text-xs",
    icon: "text-sm",
  },

  md: {
    title: "text-sm",
    value: "text-2xl",
    note: "text-sm",
    icon: "text-base",
  },

  lg: {
    title: "text-sm",
    value: "text-3xl",
    note: "text-sm",
    icon: "text-lg",
  },
};

/* =====================================================
   SEMANTIC COLOR
===================================================== */

/**
 * Semua warna utama menggunakan
 * CSS variable dari global theme system.
 *
 * Dengan demikian:
 *
 * Blue    → biru
 * Cyan    → cyan
 * Emerald → hijau
 * Purple  → ungu
 * Rose    → merah/pink
 * dll.
 *
 * tanpa perlu mengubah component.
 */

const VARIANT_COLOR_MAP: Record<
  StatVariant,
  string
> = {
  neutral:
    "var(--primary)",

  success:
    "var(--success)",

  warning:
    "var(--warning)",

  danger:
    "var(--danger)",

  info:
    "var(--info)",

  governance:
    "var(--secondary)",

  leadership:
    "var(--accent)",
};

/* =====================================================
   ICON BACKGROUND
===================================================== */

const VARIANT_SOFT_MAP: Record<
  StatVariant,
  string
> = {
  neutral:
    "var(--brand-primary-soft)",

  success:
    "color-mix(in srgb, var(--success) 12%, transparent)",

  warning:
    "color-mix(in srgb, var(--warning) 12%, transparent)",

  danger:
    "color-mix(in srgb, var(--danger) 12%, transparent)",

  info:
    "color-mix(in srgb, var(--info) 12%, transparent)",

  governance:
    "var(--brand-primary-soft)",

  leadership:
    "color-mix(in srgb, var(--accent) 12%, transparent)",
};

/* =====================================================
   AUTO DETECT VARIANT
===================================================== */

function autoDetectVariant(
  value: string | number,
): StatVariant {
  if (typeof value === "number") {
    if (value < 0) {
      return "danger";
    }

    if (value === 0) {
      return "warning";
    }

    return "success";
  }

  return "neutral";
}

/* =====================================================
   ICON RENDERER
===================================================== */

function renderIcon(
  icon: StatCardProps["icon"],
  sizeClass: string,
  color: string,
) {
  if (!icon) {
    return null;
  }

  /* ---------------------------------------------------
     React Element
  --------------------------------------------------- */

  if (
    React.isValidElement<{
      className?: string;
      style?: React.CSSProperties;
    }>(icon)
  ) {
    return React.cloneElement(
      icon,
      {
        className: clsx(
          icon.props.className,
          sizeClass,
          "transition-all duration-300",
        ),

        style: {
          ...icon.props.style,
          color,
        },
      },
    );
  }

  /* ---------------------------------------------------
     Component
  --------------------------------------------------- */

  if (
    typeof icon === "function"
  ) {
    return React.createElement(
      icon as React.ElementType,
      {
        className: sizeClass,
        style: {
          color,
        },
      },
    );
  }

  return null;
}

/* =====================================================
   COMPONENT
===================================================== */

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

  /* ===================================================
     RESOLVE VARIANT
  =================================================== */

  const semanticVariant =
    variant ??
    autoDetectVariant(value);

  /* ===================================================
     RESOLVE COLOR
  =================================================== */

  const valueColor =
    color ||
    VARIANT_COLOR_MAP[
      semanticVariant
    ];

  const softColor =
    VARIANT_SOFT_MAP[
      semanticVariant
    ];

  const styles =
    SIZE_MAP[size];

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className={clsx(
        `
          group
          relative
          overflow-hidden
          rounded-2xl
          border
          p-6
          pl-7

          backdrop-blur-md

          bg-[var(--card)]
          border-[var(--border-soft)]

          shadow-[0_8px_24px_rgba(0,0,0,0.08)]

          transition-all
          duration-300

          hover:-translate-y-0.5
          hover:shadow-[0_12px_36px_rgba(0,0,0,0.14)]

          dark:shadow-[0_8px_28px_rgba(0,0,0,0.22)]
          dark:hover:shadow-[0_12px_42px_rgba(0,0,0,0.32)]
        `,
        className,
      )}
    >

      {/* =================================================
          TOP THEME ACCENT
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          left-0
          top-0
          h-[3px]
          w-full
        "
        style={{
          background:
            `linear-gradient(
              90deg,
              ${valueColor},
              color-mix(
                in srgb,
                ${valueColor} 30%,
                transparent
              )
            )`,
        }}
      />

      {/* =================================================
          ACCENT GLOW
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          -right-12
          -top-12
          h-28
          w-28
          rounded-full
          opacity-0
          blur-3xl
          transition-opacity
          duration-500
          group-hover:opacity-30
        "
        style={{
          background:
            valueColor,
        }}
      />

      {/* =================================================
          TOP BORDER HIGHLIGHT
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          left-0
          top-[3px]
          h-px
          w-full
          bg-black/[0.04]
          dark:bg-white/[0.08]
        "
      />

      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          space-y-2
        "
      >

        {/* =================================================
            TITLE + ICON
        ================================================= */}

        <div
          className={clsx(
            `
              flex
              items-center
              gap-2
              font-medium
              text-[var(--text-soft)]
            `,
            styles.title,
          )}
        >

          {icon && (
            <span
              className="
                flex
                shrink-0
                items-center
                justify-center
                rounded-lg
                p-1
                transition-all
                duration-300
                group-hover:scale-105
              "
              style={{
                color: valueColor,
                background:
                  softColor,
              }}
            >
              {renderIcon(
                icon,
                clsx(
                  styles.icon,
                  "opacity-90 group-hover:opacity-100",
                ),
                valueColor,
              )}
            </span>
          )}

          <span>
            {title}
          </span>

        </div>

        {/* =================================================
            VALUE
        ================================================= */}

        <div
          className={clsx(
            `
              font-bold
              tracking-tight
            `,
            styles.value,
          )}
          style={{
            color: valueColor,
          }}
        >
          {value}
        </div>

        {/* =================================================
            TREND
        ================================================= */}

        {trend &&
          trendValue !== undefined &&
          trendValue !== null && (

            <div
              className="
                flex
                items-center
                gap-1
                text-sm
                font-medium
              "
              style={{
                color:
                  trend === "up"
                    ? "var(--success)"
                    : "var(--danger)",
              }}
            >

              {trend === "up" && (
                <TrendingUp
                  className="
                    h-4
                    w-4
                  "
                />
              )}

              {trend === "down" && (
                <TrendingDown
                  className="
                    h-4
                    w-4
                  "
                />
              )}

              <span>
                {trendValue}
              </span>

            </div>
          )}

        {/* =================================================
            NOTE
        ================================================= */}

        {note && (
          <div
            className={clsx(
              `
                leading-snug
                text-[var(--text-soft)]
              `,
              styles.note,
            )}
          >
            {note}
          </div>
        )}

      </div>
    </div>
  );
}