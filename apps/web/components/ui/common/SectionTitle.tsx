//===============================================
// apps/web/components/ui/common/SectionTitle.tsx
//===============================================

"use client";

import React from "react";
import clsx from "clsx";

interface SectionTitleProps {
  title: string;

  /**
   * Subtitle baru yang direkomendasikan.
   */
  subtitle?: React.ReactNode;

  /**
   * Backward compatibility.
   * Tetap didukung untuk page lama.
   */
  description?: React.ReactNode;

  /**
   * Optional icon / visual identifier.
   */
  icon?: React.ReactNode;

  /**
   * Tampilkan garis pemisah.
   */
  divider?: boolean;

  /**
   * Visual hierarchy.
   */
  variant?: "default" | "subtle" | "bold";

  subtitleClassName?: string;

  className?: string;
}

export const SectionTitle: React.FC<
  SectionTitleProps
> = ({
  title,
  subtitle,
  description,
  icon,
  divider = true,
  variant = "default",
  subtitleClassName,
  className,
}) => {

  // =====================================================
  // TEXT
  // =====================================================

  const text =
    subtitle ?? description;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className={clsx(
        "mb-6 w-full",
        className,
      )}
    >

      {/* =================================================
          TITLE AREA
      ================================================= */}

      <div
        className="
          flex
          items-start
          gap-3
        "
      >

        {/* =================================================
            ICON
        ================================================= */}

        {icon && (
          <div className="shrink-0">
            {icon}
          </div>
        )}


        {/* =================================================
            TITLE + SUBTITLE
        ================================================= */}

        <div className="flex min-w-0 flex-col gap-1">

          <h2
            className={clsx(
              "tracking-tight transition-colors duration-200",

              // ---------------------------------------------
              // DEFAULT
              // ---------------------------------------------

              variant === "default" && [
                "text-lg",
                "font-semibold",
                "text-[var(--fg)]",
              ],

              // ---------------------------------------------
              // SUBTLE
              // ---------------------------------------------

              variant === "subtle" && [
                "text-base",
                "font-medium",
                "text-[var(--text-soft)]",
              ],

              // ---------------------------------------------
              // BOLD
              // ---------------------------------------------

              variant === "bold" && [
                "text-xl",
                "font-bold",
                "text-[var(--fg)]",
              ],
            )}
          >
            {title}
          </h2>


          {/* =================================================
              SUBTITLE / DESCRIPTION
          ================================================= */}

          {text && (
            <div
              className={clsx(
                "max-w-2xl text-sm leading-6 text-[var(--text-soft)] transition-colors duration-200",
                subtitleClassName,
              )}
            >
              {text}
            </div>
          )}

        </div>

      </div>


      {/* =================================================
          DIVIDER
      ================================================= */}

      {divider && (
        <div
          className="
            mt-4
            h-px
            w-full
            bg-gradient-to-r
            from-[var(--brand-primary)]
            via-[var(--brand-primary-soft)]
            to-transparent
            opacity-60
            transition-all
            duration-300
          "
        />
      )}

    </div>
  );
};

export default SectionTitle;
