//======================================================
// apps/web/components/ui/cards/HeaderStatCard.tsx
//======================================================

"use client";

import clsx from "clsx";
import React from "react";

/* =====================================================
   TYPES
===================================================== */

type HeaderStatVariant =
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "info"
  | "danger";

interface HeaderStatCardProps {
  title: string;
  value: string | number;
  note?: string;
  variant?: HeaderStatVariant;
  icon?:
    | React.ElementType
    | React.ReactNode;
  className?: string;
}


/* =====================================================
   COLOR SYSTEM
===================================================== */

const COLOR_MAP: Record<
  HeaderStatVariant,
  {
    color: string;
    soft: string;
    border: string;
  }
> = {
  primary: {
    color: "var(--primary)",
    soft: "var(--brand-primary-soft)",
    border: "color-mix(in srgb, var(--primary) 18%, transparent)",
  },

  secondary: {
    color: "var(--secondary)",
    soft: "color-mix(in srgb, var(--secondary) 10%, transparent)",
    border: "color-mix(in srgb, var(--secondary) 18%, transparent)",
  },

  success: {
    color: "var(--success)",
    soft: "color-mix(in srgb, var(--success) 10%, transparent)",
    border: "color-mix(in srgb, var(--success) 18%, transparent)",
  },

  warning: {
    color: "var(--warning)",
    soft: "color-mix(in srgb, var(--warning) 10%, transparent)",
    border: "color-mix(in srgb, var(--warning) 18%, transparent)",
  },

  info: {
    color: "var(--info)",
    soft: "color-mix(in srgb, var(--info) 10%, transparent)",
    border: "color-mix(in srgb, var(--info) 18%, transparent)",
  },

  danger: {
    color: "var(--danger)",
    soft: "color-mix(in srgb, var(--danger) 10%, transparent)",
    border: "color-mix(in srgb, var(--danger) 18%, transparent)",
  },
};


/* =====================================================
   ICON RENDERER
===================================================== */

function renderIcon(
  icon: HeaderStatCardProps["icon"],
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
          "h-3.5 w-3.5",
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
        className:
          "h-3.5 w-3.5",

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

export default function HeaderStatCard({
  title,
  value,
  note = "Jenis Pajak",
  variant = "primary",
  icon,
  className,
}: HeaderStatCardProps) {

  const colors =
    COLOR_MAP[variant];


  return (
    <div
      className={clsx(
        `
          group
          relative
          flex
          min-w-[108px]
          items-center
          gap-2.5

          overflow-hidden
          rounded-xl

          border

          bg-[var(--card)]

          px-2.5
          py-2

          shadow-[0_2px_10px_rgba(0,0,0,0.04)]

          transition-all
          duration-200

          hover:-translate-y-px
          hover:shadow-[0_4px_14px_rgba(0,0,0,0.07)]

          dark:shadow-[0_2px_10px_rgba(0,0,0,0.16)]
          dark:hover:shadow-[0_4px_16px_rgba(0,0,0,0.22)]
        `,
        className,
      )}
      style={{
        borderColor:
          colors.border,
      }}
    >

      {/* =================================================
          ACCENT
      ================================================= */}

      <span
        className="
          absolute
          bottom-0
          left-0
          top-0
          w-[3px]
        "
        style={{
          background:
            colors.color,
        }}
      />


      {/* =================================================
          ICON
      ================================================= */}

      {icon && (
        <span
          className="
            flex
            h-7
            w-7
            shrink-0
            items-center
            justify-center
            rounded-lg
          "
          style={{
            color:
              colors.color,

            background:
              colors.soft,
          }}
        >
          {renderIcon(
            icon,
            colors.color,
          )}
        </span>
      )}


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          min-w-0
          leading-none
        "
      >

        <div
          className="
            flex
            items-baseline
            gap-1.5
          "
        >

          <span
            className="
              text-[11px]
              font-semibold
              tracking-tight
              text-[var(--fg)]
            "
          >
            {title}
          </span>

          <span
            className="
              text-sm
              font-bold
              tracking-tight
            "
            style={{
              color:
                colors.color,
            }}
          >
            {value}
          </span>

        </div>


        {note && (
          <p
            className="
              mt-1
              truncate
              text-[8px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            {note}
          </p>
        )}

      </div>


      {/* =================================================
          SUBTLE HOVER GLOW
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          -right-5
          -top-5
          h-10
          w-10
          rounded-full
          opacity-0
          blur-xl
          transition-opacity
          duration-300
          group-hover:opacity-20
        "
        style={{
          background:
            colors.color,
        }}
      />

    </div>
  );
}