//===============================================
// apps/web/components/ui/buttons/QuickAction.tsx
//===============================================

"use client";

import Link from "next/link";
import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import React from "react";

interface QuickActionProps {
  primary?: boolean;
  href?: string;
  icon?: LucideIcon;
  label: string;
  onClick?: () => void;

  variant?:
    | "primary"
    | "secondary"
    | "ghost"
    | "danger";

  size?: "sm" | "md" | "lg";

  iconPosition?:
    | "left"
    | "right";

  badge?: number | string;

  fullWidth?: boolean;
  iconOnly?: boolean;

  disabled?: boolean;
  loading?: boolean;

  type?:
    | "button"
    | "submit";

  className?: string;
}

export default function QuickAction({
  href,
  icon: Icon,
  label,
  onClick,

  variant = "secondary",
  size = "md",
  iconPosition = "left",

  badge,

  fullWidth = false,
  iconOnly = false,

  disabled = false,
  loading = false,

  type = "button",

  className,
}: QuickActionProps) {

  // =====================================================
  // STATE
  // =====================================================

  const isDisabled =
    disabled || loading;


  // =====================================================
  // SIZE
  // =====================================================

  const sizeClass = {
    sm: `
      min-h-9
      px-3
      py-2
      text-xs
      rounded-lg
    `,

    md: `
      min-h-10
      px-5
      py-2.5
      text-sm
      rounded-xl
    `,

    lg: `
      min-h-12
      px-6
      py-3
      text-base
      rounded-xl
    `,
  }[size];


  // =====================================================
  // BASE
  // =====================================================

  const baseClass = clsx(
    `
      relative
      group
      inline-flex
      items-center
      justify-center
      gap-2
      overflow-hidden

      font-semibold
      transition-all
      duration-300
      ease-out

      active:scale-[0.97]

      focus:outline-none
      focus-visible:ring-2
      focus-visible:ring-[var(--primary)]
      focus-visible:ring-offset-2
      focus-visible:ring-offset-[var(--bg)]

      disabled:cursor-not-allowed
    `,

    sizeClass,

    fullWidth &&
      "w-full",

    iconOnly &&
      "h-9 w-9 min-h-9 !p-0",

    isDisabled &&
      "pointer-events-none opacity-60",


    // ===================================================
    // PRIMARY
    // ===================================================

    variant === "primary" && `
      border
      border-[var(--primary)]

      bg-[var(--primary)]

      text-[var(--primary-foreground)]

      shadow-[0_8px_28px_-8px_var(--primary)]

      hover:brightness-110
      hover:shadow-[0_12px_35px_-8px_var(--primary)]
    `,


    // ===================================================
    // SECONDARY
    // ===================================================

    variant === "secondary" && `
      border
      border-[var(--border-soft)]

      bg-[var(--surface)]

      text-[var(--fg)]

      shadow-sm

      hover:border-[var(--primary)]
      hover:bg-[var(--brand-primary-soft)]
    `,


    // ===================================================
    // GHOST
    // ===================================================

    variant === "ghost" && `
      border
      border-transparent

      bg-transparent

      text-[var(--fg)]

      hover:border-[var(--border-soft)]
      hover:bg-[var(--brand-primary-soft)]
      hover:text-[var(--primary)]
    `,


    // ===================================================
    // DANGER
    // ===================================================
    variant === "danger" && `
      border
      border-transparent

      bg-transparent

      text-[var(--danger)]

      hover:border-red-200
      hover:bg-red-50
      hover:text-red-600

      hover:shadow-sm
    `,

    className,
  );


  // =====================================================
  // GLOW
  // =====================================================

  const glowClass = clsx(
    `
      pointer-events-none
      absolute
      -inset-1
      rounded-[inherit]
      opacity-0
      blur-xl
      transition-opacity
      duration-700
    `,


    variant === "primary" &&
      `
        bg-[var(--primary)]
        group-hover:opacity-30
      `,


    variant === "secondary" &&
      `
        bg-[var(--primary)]
        group-hover:opacity-10
      `,


    variant === "ghost" &&
      `
        bg-[var(--primary)]
        group-hover:opacity-10
      `,


    variant === "danger" &&
      `
        bg-[var(--danger)]
        group-hover:opacity-25
      `,
  );


  // =====================================================
  // ICON
  // =====================================================

  const iconClass = clsx(
    `
      h-[18px]
      w-[18px]
      shrink-0

      transition-transform
      duration-300

      group-hover:scale-110
    `,


    variant === "primary" &&
      `
        text-[var(--primary-foreground)]
        drop-shadow-[0_0_6px_rgba(255,255,255,0.35)]
      `,


    variant === "secondary" &&
      `
        text-[var(--primary)]
      `,


    variant === "ghost" &&
      `
        text-[var(--primary)]
      `,


    variant === "danger" &&
      `
        text-[var(--danger)]
        group-hover:text-red-600
      `,
  );


  // =====================================================
  // LOADING
  // =====================================================

  const loadingColor =
    variant === "primary"
      ? `
        border-[color-mix(in_srgb,var(--primary-foreground)_40%,transparent)]
        border-t-[var(--primary-foreground)]
      `
      : variant === "danger"
        ? `
          border-white/40
          border-t-white
        `
        : `
          border-[var(--brand-primary-soft)]
          border-t-[var(--primary)]
        `;


  // =====================================================
  // CONTENT
  // =====================================================

  const content = (
    <>
      {/* ================================================
          GLOW
      ================================================= */}

      <span
        aria-hidden="true"
        className={glowClass}
      />


      {/* ================================================
          CONTENT
      ================================================= */}

      <span
        className="
          relative
          z-10
          inline-flex
          items-center
          justify-center
          gap-2
        "
      >

        {/* ==============================================
            LOADING
        ============================================== */}

        {loading ? (

          <span
            aria-hidden="true"
            className={clsx(
              `
                h-4
                w-4
                rounded-full
                border-2
                animate-spin
              `,
              loadingColor,
            )}
          />

        ) : (

          <>
            {/* ==========================================
                LEFT ICON
            ========================================== */}

            {Icon &&
              iconPosition === "left" && (
                <Icon
                  className={iconClass}
                  aria-hidden="true"
                />
              )}


            {/* ==========================================
                LABEL
            ========================================== */}

            <span className={iconOnly ? "sr-only" : undefined}>
              {label}
            </span>


            {/* ==========================================
                RIGHT ICON
            ========================================== */}

            {Icon &&
              iconPosition === "right" && (
                <Icon
                  className={iconClass}
                  aria-hidden="true"
                />
              )}
          </>

        )}


        {/* ==============================================
            BADGE
        ============================================== */}

        {badge !== undefined &&
          badge !== null && (

            <span
              className="
                ml-1
                inline-flex
                min-w-5
                items-center
                justify-center
                rounded-full
                border
                border-[var(--danger)]
                bg-[var(--danger)]
                px-1.5
                py-0.5
                text-[10px]
                font-bold
                leading-none
                text-white
              "
            >
              {badge}
            </span>

          )}

      </span>
    </>
  );


  // =====================================================
  // LINK
  // =====================================================

  if (
    href &&
    !isDisabled
  ) {
    return (
      <Link
        href={href}
        className={baseClass}
        aria-disabled={isDisabled}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
      >
        {content}
      </Link>
    );
  }


  // =====================================================
  // BUTTON
  // =====================================================

  return (
    <button
      type={type}
      className={baseClass}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading}
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
    >
      {content}
    </button>
  );
}
