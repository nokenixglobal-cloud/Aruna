//===========================================
// apps/web/components/ui/cards/GlassCard.tsx
//===========================================

"use client";

import React from "react";
import clsx from "clsx";

type GlassCardProps =
  React.HTMLAttributes<HTMLDivElement> & {
    children?: React.ReactNode;
    hover?: boolean;
    mode?: "glass" | "soft";
  };

export default function GlassCard({
  children,
  className,
  hover = false,
  mode = "soft",
  ...props
}: GlassCardProps) {
  return (
    <div
      {...props}
      className={clsx(
        // =================================================
        // BASE
        // =================================================
        `
          relative
          isolate
          overflow-hidden
          rounded-2xl
          p-3
          text-[var(--fg)]
          transition-all
          duration-300
        `,

        // =================================================
        // GLASS MODE
        // =================================================
        mode === "glass" &&
          `
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            shadow-[0_8px_30px_rgba(0,0,0,0.08)]
            backdrop-blur-xl

            dark:bg-[var(--surface-soft)]
            dark:shadow-[0_8px_40px_rgba(0,0,0,0.35)]
          `,

        // =================================================
        // SOFT MODE
        // =================================================
        mode === "soft" &&
          `
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            shadow-sm

            dark:shadow-[0_2px_10px_rgba(0,0,0,0.25)]
          `,

        // =================================================
        // TYPOGRAPHY
        // =================================================
        `
          [&_h1]:text-[var(--fg)]
          [&_h2]:text-[var(--fg)]
          [&_h3]:text-[var(--fg)]
          [&_h4]:text-[var(--fg)]
          [&_strong]:text-[var(--brand-primary)]
          [&_b]:text-[var(--brand-primary)]
          [&_small]:text-[var(--text-soft)]
        `,

        // =================================================
        // HOVER
        // =================================================
        hover &&
          `
            hover:-translate-y-1
            hover:border-[var(--brand-primary)]
            hover:shadow-lg

            dark:hover:shadow-[0_12px_40px_rgba(0,0,0,0.45)]
          `,

        className,
      )}
    >
      {/* =================================================
          GLASS OVERLAY
      ================================================= */}

      {mode === "glass" && (
        <>
          {/* Soft highlight */}
          <div
            className="
              pointer-events-none
              absolute
              inset-0
              rounded-2xl
              bg-gradient-to-br
              from-[var(--brand-primary-soft)]
              via-transparent
              to-transparent
              opacity-60
            "
          />

          {/* Top accent */}
          <div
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
              opacity-30
            "
          />

          {/* Inner glass edge */}
          <div
            className="
              pointer-events-none
              absolute
              inset-0
              rounded-2xl
              shadow-[inset_0_1px_2px_rgba(255,255,255,0.18)]
              dark:shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)]
            "
          />
        </>
      )}

      {/* =================================================
          CONTENT
      ================================================= */}

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}