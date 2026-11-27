//======================================================================================
// apps\web\components\ui\cards\StickyActionCard.tsx
//======================================================================================

"use client";
import React from "react";
import GlassCard from "./GlassCard";

/* =====================================================
   PROPS
===================================================== */

interface StickyActionCardProps {
  /**
   * Icon informasi di sisi kiri.
   */
  icon?: React.ReactNode;

  /**
   * Judul informasi.
   */
  title?: string;

  /**
   * Deskripsi informasi.
   */
  description?: string;

  /**
   * API lama — tetap dipertahankan.
   *
   * Gunakan untuk satu action sederhana.
   */
  action?: React.ReactNode;

  /**
   * API tambahan untuk kebutuhan yang lebih kompleks.
   *
   * Bisa berisi beberapa button, select,
   * filter, atau custom action group.
   */
  actions?: React.ReactNode;

  /**
   * Content custom penuh.
   *
   * API tambahan baru.
   *
   * Jika digunakan, children akan menjadi
   * content utama di dalam StickyActionCard.
   *
   * API lama tetap berjalan tanpa perubahan.
   */
  children?: React.ReactNode;

  /**
   * Class tambahan untuk wrapper actions.
   */
  actionsClassName?: string;

  /**
   * Class tambahan untuk area content utama.
   */
  contentClassName?: string;

  /**
   * Class tambahan untuk outer sticky wrapper.
   */
  className?: string;

  /**
   * Posisi sticky.
   *
   * Default: bottom-4
   */
  bottomClassName?: string;

  /**
   * Tampilkan informasi title/description.
   *
   * Default: true.
   *
   * Informasi tetap disembunyikan pada mobile
   * untuk menjaga layout tetap compact.
   */
  showInfo?: boolean;

  /**
   * Izinkan menu atau picker di children keluar dari batas card.
   */
  overflowVisible?: boolean;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function StickyActionCard({
  icon,
  title,
  description,
  action,
  actions,
  children,
  actionsClassName = "",
  contentClassName = "",
  className = "",
  bottomClassName = "bottom-4",
  showInfo = true,
  overflowVisible = false,
}: StickyActionCardProps) {
  const hasInfo =
    showInfo &&
    Boolean(
      icon ||
        title ||
        description,
    );

  const actionContent = actions ?? action;
  const hasAction = Boolean(actionContent);
  const hasChildren = Boolean(children);

  return (
    <div
      className={`
        sticky
        ${bottomClassName}
        z-30
        ${className}
      `}
    >
      <GlassCard
        className={`
          relative
          ${overflowVisible ? "!overflow-visible" : "overflow-hidden"}
          rounded-2xl
          border
          border-[var(--border-soft)]
          bg-[var(--card)]/95
          px-3
          py-3.5
          shadow-[0_14px_40px_rgba(15,23,42,0.12)]
          backdrop-blur-xl
          supports-[backdrop-filter]:bg-[var(--card)]/80
          dark:shadow-[0_14px_40px_rgba(0,0,0,0.28)]
        `}
      >
        {/* =================================================
            PREMIUM TOP HIGHLIGHT
        ================================================= */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            inset-x-0
            top-0
            h-px
            bg-gradient-to-r
            from-transparent
            via-[var(--brand-primary)]
            to-transparent
            opacity-60
          "
        />

        {/* =================================================
            PREMIUM AMBIENT GLOW — LEFT
        ================================================= */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -left-16
            -top-16
            h-32
            w-32
            rounded-full
            bg-[var(--brand-primary)]
            opacity-[0.035]
            blur-3xl
          "
        />

        {/* =================================================
            PREMIUM AMBIENT GLOW — RIGHT
        ================================================= */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            -right-20
            -bottom-20
            h-36
            w-36
            rounded-full
            bg-[var(--brand-primary)]
            opacity-[0.025]
            blur-3xl
          "
        />

        {/* =================================================
            CUSTOM CONTENT
        ================================================= */}

        {hasChildren ? (
          <div
            className={`
              relative
              ${contentClassName}
            `}
          >
            {children}
          </div>
        ) : (
          /* =================================================
             LEGACY CONTENT
          ================================================= */

          <div
            className={`
              relative
              flex
              min-h-12
              items-center
              justify-between
              gap-3
              ${contentClassName}
            `}
          >
            {/* =============================================
                INFORMATION
            ============================================= */}

            {hasInfo && (
              <div
                className="
                  hidden
                  min-w-0
                  flex-1
                  items-center
                  gap-2.5
                  sm:flex
                "
              >
                {icon && (
                  <div
                    className="
                      relative
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      overflow-hidden
                      rounded-xl
                      border
                      border-[var(--brand-primary-soft)]
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                      shadow-[0_4px_14px_rgba(0,0,0,0.04)]
                    "
                  >
                    <span
                      aria-hidden="true"
                      className="
                        pointer-events-none
                        absolute
                        inset-0
                        rounded-xl
                        bg-[var(--brand-primary)]
                        opacity-10
                        blur-md
                      "
                    />

                    <span className="relative z-10">
                      {icon}
                    </span>
                  </div>
                )}

                <div className="min-w-0">
                  {title && (
                    <p
                      className="
                        truncate
                        text-xs
                        font-semibold
                        leading-4
                        text-[var(--fg)]
                      "
                    >
                      {title}
                    </p>
                  )}

                  {description && (
                    <p
                      className="
                        mt-0.5
                        truncate
                        text-[10px]
                        leading-4
                        text-[var(--text-soft)]
                      "
                    >
                      {description}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* =============================================
                ACTIONS
            ============================================= */}

            {hasAction && (
              <div
                className={`
                  flex
                  w-full
                  shrink-0
                  items-center
                  justify-end
                  gap-2
                  ${hasInfo ? "sm:w-auto" : ""}
                  ${actionsClassName}
                `}
              >
                {actionContent}
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
