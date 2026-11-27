//=============================================
// apps\web\components\ui\common\EmptyState.tsx
//=============================================

"use client";

import React from "react";
import clsx from "clsx";
import { Inbox } from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";

// =====================================================
// TYPES
// =====================================================

type EmptyStateVariant =
  | "default"
  | "compact"
  | "dashed";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;

  /**
   * Simple action
   */
  actionLabel?: string;
  onAction?: () => void;

  /**
   * Advanced / custom action.
   * Jika tersedia, akan meng-override actionLabel.
   */
  action?: React.ReactNode;

  variant?: EmptyStateVariant;
  className?: string;
};

// =====================================================
// DEFAULT ICON
// =====================================================

function DefaultEmptyStateIcon() {
  return (
    <div
      className="
        relative
        flex
        items-center
        justify-center
      "
    >
      {/* Ambient glow */}
      <span
        className="
          pointer-events-none
          absolute
          h-16
          w-16
          rounded-full
          bg-[var(--brand-primary-soft)]
          opacity-25
          blur-xl
        "
      />

      {/* Floating icon */}
      <Inbox
        className="
          relative
          z-10
          h-12
          w-12
          text-[var(--brand-primary)]
          animate-pulse
        "
        strokeWidth={1.5}
        aria-hidden="true"
      />
    </div>
  );
}

// =====================================================
// COMPONENT
// =====================================================

export default function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  action,
  variant = "default",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={clsx(
        `
          relative
          flex
          w-full
          flex-col
          items-center
          justify-center
          gap-3
          overflow-hidden
          text-center
          transition-colors
          duration-300
        `,

        // ------------------------------------------------
        // VARIANT
        // ------------------------------------------------

        variant === "default" && `
          py-16
        `,

        variant === "compact" && `
          py-10
        `,

        variant === "dashed" && `
          rounded-2xl
          border-2
          border-dashed
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          px-6
          py-16
        `,

        className,
      )}
    >
      {/* =================================================
          AMBIENT THEME GLOW
      ================================================= */}

      {variant !== "compact" && (
        <div
          className="
            pointer-events-none
            absolute
            left-1/2
            top-1/2
            h-40
            w-40
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-20
            blur-3xl
          "
        />
      )}

      {/* =================================================
          ICON
      ================================================= */}

      <div
        className="
          relative
          z-10
          flex
          shrink-0
          items-center
          justify-center
          text-[var(--brand-primary)]
        "
      >
        {icon ?? <DefaultEmptyStateIcon />}
      </div>

      {/* =================================================
          TITLE
      ================================================= */}

      <h3
        className="
          relative
          z-10
          max-w-lg
          text-lg
          font-semibold
          tracking-tight
          text-[var(--fg)]
        "
      >
        {title}
      </h3>

      {/* =================================================
          DESCRIPTION
      ================================================= */}

      {description && (
        <p
          className="
            relative
            z-10
            max-w-md
            text-sm
            leading-6
            text-[var(--text-soft)]
          "
        >
          {description}
        </p>
      )}

      {/* =================================================
          ACTION
      ================================================= */}

      {(action || actionLabel) && (
        <div
          className="
            relative
            z-10
            mt-4
          "
        >
          {action ? (
            action
          ) : (
            <ActionButton
              onClick={onAction}
              size="sm"
            >
              {actionLabel}
            </ActionButton>
          )}
        </div>
      )}
    </div>
  );
}

