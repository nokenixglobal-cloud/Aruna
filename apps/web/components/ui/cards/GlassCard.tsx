//====================================================
// D:\aruna\apps\web\components\ui\cards\GlassCard.tsx
//====================================================

"use client";

import React from "react";
import clsx from "clsx";

type GlassCardProps = React.HTMLAttributes<HTMLDivElement> & {
  children?: React.ReactNode;
  hover?: boolean;
  mode?: "glass" | "soft";
};

export default function GlassCard({
  children,
  className,
  hover = false,
  mode = "soft",
  ...props // ✅ FIX WAJIB
}: GlassCardProps) {
  return (
    <div
      {...props} // ✅ sekarang valid
      className={clsx(
        `
        relative rounded-2xl p-6
        transition-all duration-300
        overflow-hidden isolate
        text-slate-800 dark:text-slate-200
        `,

        /* ================= MODE ================= */

        mode === "glass" &&
          `
          backdrop-blur-xl
          bg-white/60 dark:bg-slate-900/60
          border border-white/40 dark:border-slate-700
          shadow-[0_8px_30px_rgba(0,0,0,0.12)]
          dark:shadow-[0_8px_40px_rgba(0,0,0,0.45)]
        `,

        mode === "soft" &&
          `
          bg-white dark:bg-slate-900
          border border-slate-200 dark:border-slate-800
          shadow-sm dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)]
        `,

        /* ================= TYPO ================= */

        `
        [&_h1]:text-slate-900 dark:[&_h1]:text-white
        [&_h2]:text-slate-800 dark:[&_h2]:text-slate-100
        [&_h3]:text-slate-700 dark:[&_h3]:text-slate-200
        [&_strong]:text-primary
        [&_b]:text-primary
        [&_small]:text-slate-500 dark:[&_small]:text-slate-400
        `,

        /* ================= HOVER ================= */

        hover &&
          `
          hover:-translate-y-1
          hover:shadow-lg
          dark:hover:shadow-[0_12px_40px_rgba(0,0,0,0.6)]
        `,

        className
      )}
    >
      {/* ✨ Glass overlay */}
      {mode === "glass" && (
        <>
          <div
            className="
              pointer-events-none absolute inset-0 rounded-2xl
              bg-gradient-to-br
              from-white/40
              via-transparent
              to-white/10
              dark:from-transparent
              dark:to-transparent
            "
          />
          <div
            className="
              pointer-events-none absolute inset-0 rounded-2xl
              shadow-inner
              dark:shadow-[inset_0_1px_2px_rgba(255,255,255,0.05)]
            "
          />
        </>
      )}

      {children}
    </div>
  );
}