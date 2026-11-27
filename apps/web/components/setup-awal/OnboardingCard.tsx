//====================================================
// apps\web\components\setup-awal\OnboardingCard.tsx
//====================================================

"use client";

import React from "react";

type OnboardingCardProps = {
  children: React.ReactNode;
  className?: string;
};

export default function OnboardingCard({
  children,
  className = "",
}: OnboardingCardProps) {
  return (
    <section
      className={`
        relative
        flex
        min-h-[560px]
        w-full
        flex-col
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--surface)]
        p-6
        shadow-[0_20px_70px_rgba(0,0,0,0.08)]
        transition-colors
        duration-300
        sm:p-8
        ${className}
      `}
    >
      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          left-1/2
          top-0
          h-px
          w-2/3
          -translate-x-1/2
          bg-gradient-to-r
          from-transparent
          via-[var(--primary)]
          to-transparent
          opacity-60
        "
      />

      {/* =================================================
          CONTENT
      ================================================= */}

      {children}
    </section>
  );
}