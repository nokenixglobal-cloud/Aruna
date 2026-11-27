//====================================================
// apps\web\components\setup-awal\OnboardingHeader.tsx
//====================================================

"use client";

import React from "react";

type OnboardingHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  subtitleClassName?: string;
  align?: "left" | "center";
  className?: string;
};

export default function OnboardingHeader({
  eyebrow,
  title,
  subtitle,
  subtitleClassName = "",
  align = "left",
  className = "",
}: OnboardingHeaderProps) {
  const centered = align === "center";

  return (
    <div
      className={`
        mb-7
        ${centered ? "text-center" : "text-left"}
        ${className}
      `}
    >
      {eyebrow && (
        <p
          className="
            text-[10px]
            font-bold
            uppercase
            tracking-[0.18em]
            text-[var(--primary)]
          "
        >
          {eyebrow}
        </p>
      )}

      <h1
        className="
          mt-1.5
          text-2xl
          font-semibold
          tracking-tight
          text-[var(--fg)]
          sm:text-3xl
        "
      >
        {title}
      </h1>

      {subtitle && (
        <p
          className={`
            mt-2
            text-sm
            font-normal
            leading-6
            text-[var(--text-soft)]
            ${centered ? "mx-auto max-w-2xl" : "max-w-2xl"}
            ${subtitleClassName}
          `}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
