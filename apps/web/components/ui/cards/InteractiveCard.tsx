//=================================================
// apps\web\components\ui\cards\InteractiveCard.tsx
//=================================================

"use client";

import Link from "next/link";
import React from "react";
import clsx from "clsx";

type InteractiveVariant =
  | "neutral"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "governance"
  | "leadership";

interface InteractiveCardProps {
  href?: string;
  disableLink?: boolean;
  className?: string;

  title?: string;
  description?: React.ReactNode;
  icon?: React.ElementType | React.ReactNode;
  children?: React.ReactNode;

  variant?: InteractiveVariant;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

/* =====================================================
   SEMANTIC COLOR
===================================================== */

const VARIANT_COLOR_MAP: Record<
  InteractiveVariant,
  string
> = {
  neutral:
    "var(--primary)",

  success:
    "var(--success)",

  info:
    "var(--info)",

  warning:
    "var(--warning)",

  danger:
    "var(--danger)",

  governance:
    "var(--secondary)",

  leadership:
    "var(--accent)",
};

/* =====================================================
   ICON BACKGROUND
===================================================== */

const VARIANT_BG_MAP: Record<
  InteractiveVariant,
  string
> = {
  neutral:
    "color-mix(in srgb, var(--primary) 10%, transparent)",

  success:
    "color-mix(in srgb, var(--success) 10%, transparent)",

  info:
    "color-mix(in srgb, var(--info) 10%, transparent)",

  warning:
    "color-mix(in srgb, var(--warning) 10%, transparent)",

  danger:
    "color-mix(in srgb, var(--danger) 10%, transparent)",

  governance:
    "color-mix(in srgb, var(--secondary) 10%, transparent)",

  leadership:
    "color-mix(in srgb, var(--accent) 10%, transparent)",
};

/* =====================================================
   ICON RENDER
===================================================== */

function renderIcon(
  icon: InteractiveCardProps["icon"],
  className: string,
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
    }>(icon)
  ) {
    return React.cloneElement(
      icon,
      {
        className: clsx(
          icon.props.className,
          className,
        ),
      },
    );
  }

  /* ---------------------------------------------------
     Component
  --------------------------------------------------- */

  if (typeof icon === "function") {
    return React.createElement(
      icon as React.ElementType,
      {
        className,
      },
    );
  }

  return null;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function InteractiveCard({
  href,
  disableLink = false,
  className,

  title,
  description,
  icon,
  children,

  variant = "neutral",
  active = false,
  onClick,
}: InteractiveCardProps) {

  const isLink =
    Boolean(href) &&
    !disableLink;

  const accentColor =
    VARIANT_COLOR_MAP[variant];

  const iconBackground =
    VARIANT_BG_MAP[variant];

  /* ===================================================
     BASE
  =================================================== */

  const baseClass = clsx(
    `
      group
      relative
      overflow-hidden
      rounded-2xl
      p-6
      pr-7

      border
      border-[var(--border-soft)]

      bg-[var(--surface)]
      dark:bg-[var(--surface)]

      backdrop-blur-md

      shadow-[0_8px_24px_rgba(0,0,0,0.06)]

      transition-all
      duration-300
      ease-out

      hover:-translate-y-0.5
      hover:shadow-[0_12px_35px_rgba(0,0,0,0.12)]

      dark:shadow-[0_8px_30px_rgba(0,0,0,0.20)]
      dark:hover:shadow-[0_12px_40px_rgba(0,0,0,0.35)]

      cursor-pointer
      select-none

      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-[var(--primary)]
      focus-visible:ring-offset-2
      focus-visible:ring-offset-[var(--bg)]
    `,

    active &&
      `
        ring-2
        ring-[var(--primary)]
        ring-offset-1
        ring-offset-[var(--bg)]
      `,

    className,
  );

  /* ===================================================
     CONTENT
  =================================================== */

  const content = (
    <>
      {/* ================================================
          CONTENT
      ================================================= */}

      <div
        className="
          relative
          space-y-2
        "
      >

        {title ? (
          <>
            {/* ==========================================
                HEADER
            ========================================== */}

            <div
              className="
                flex
                items-center
                gap-3
              "
            >

              {/* ICON */}

              {icon && (
                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl

                    border
                    border-[var(--border-soft)]

                    transition-all
                    duration-300

                    group-hover:scale-110
                    group-hover:border-[var(--primary)]
                  "
                  style={{
                    background:
                      iconBackground,
                  }}
                >
                  {renderIcon(
                    icon,
                    "h-5 w-5",
                  )}
                </div>
              )}

              {/* TITLE */}

              <h3
                className="
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                  transition-colors
                  duration-200
                "
              >
                {title}
              </h3>

            </div>


            {/* ==========================================
                DESCRIPTION
            ========================================== */}

            {description && (
              <div
                className="
                  text-sm
                  leading-snug
                  text-[var(--text-soft)]
                "
              >
                {description}
              </div>
            )}

          </>
        ) : (
          children
        )}

      </div>


      {/* =================================================
          TITAN ACCENT
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          h-[3px]
          w-full
          opacity-80
          transition-all
          duration-300
          group-hover:h-[4px]
          group-hover:opacity-100
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              color-mix(
                in srgb,
                ${accentColor} 20%,
                transparent
              ),
              ${accentColor},
              color-mix(
                in srgb,
                ${accentColor} 20%,
                transparent
              )
            )
          `,
        }}
      />

      {/* =================================================
          ACCENT BORDER
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          bottom-[3px]
          left-0
          h-px
          w-full
          bg-[var(--border-soft)]
          opacity-70
        "
      />

    </>
  );

  /* ===================================================
     LINK
  =================================================== */

  if (isLink) {
    return (
      <Link
        href={href!}
        className={baseClass}
      >
        {content}
      </Link>
    );
  }

  /* ===================================================
     BUTTON-LIKE CARD
  =================================================== */

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;

        if (
          event.key === "Enter" ||
          event.key === " "
        ) {
          event.preventDefault();
          onClick?.(
            event as unknown as React.MouseEvent<HTMLDivElement>,
          );
        }
      }}
      className={baseClass}
    >
      {content}
    </div>
  );
}