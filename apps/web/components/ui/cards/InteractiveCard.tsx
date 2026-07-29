//==========================================================
// D:\aruna\apps\web\components\ui\cards\InteractiveCard.tsx
// SUPER PREMIUM TITAN 2026 — Executive Interactive Card (Bottom Accent)
//==========================================================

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

/* ================= SEMANTIC COLOR ================= */
const VARIANT_MAP: Record<InteractiveVariant, string> = {
  neutral: "text-indigo-600 dark:text-indigo-400",
  success: "text-emerald-600 dark:text-emerald-400",
  info: "text-cyan-600 dark:text-cyan-400",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-rose-600 dark:text-rose-400",
  governance: "text-teal-600 dark:text-teal-400",
  leadership: "text-violet-600 dark:text-violet-400",
};

/* ================= ACCENT GRADIENT ================= */
const ACCENT_MAP: Record<InteractiveVariant, string> = {
  neutral: "from-indigo-400/30 to-indigo-500/80",
  success: "from-emerald-400/30 to-emerald-500/80",
  info: "from-cyan-400/30 to-cyan-500/80",
  warning: "from-amber-400/30 to-amber-500/80",
  danger: "from-rose-400/30 to-rose-500/80",
  governance: "from-teal-400/30 to-teal-500/80",
  leadership: "from-violet-400/30 to-violet-500/80",
};

/* ================= ICON RENDER ================= */
function renderIcon(icon: InteractiveCardProps["icon"], className: string) {
  if (!icon) return null;

  if (React.isValidElement<{ className?: string }>(icon)) {
    return React.cloneElement(icon, {
      className: clsx(icon.props.className, className),
    });
  }

  if (typeof icon === "function") {
    return React.createElement(icon as any, { className });
  }

  return null;
}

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
  const isLink = !!href && !disableLink;
  const accentGradient = ACCENT_MAP[variant];
  const accentColor = VARIANT_MAP[variant];

  const baseClass = clsx(
    `
    group relative overflow-hidden rounded-2xl p-6 pr-7
    backdrop-blur-md transition-all duration-300
    bg-white/70 dark:bg-[#020617]/80
    border border-slate-200/70 dark:border-white/10
    shadow-[0_8px_24px_rgba(0,0,0,0.08)]
    hover:shadow-[0_2px_24px_rgba(0,0,0,0.18)]
    hover:-translate-y-0.4
    cursor-pointer select-none
    `,
    active && "ring-2 ring-offset-1 ring-teal-400/40",
    className
  );

  const content = (
    <>
      {/* CONTENT */}
      <div className="relative space-y-2">
        {title ? (
          <>
            <div className="flex items-center gap-3">
              {icon && (
                <div
                  className={clsx(
                    `
                    p-2 rounded-xl
                    bg-black/5 dark:bg-white/5
                    transition-transform duration-300
                    group-hover:scale-110
                    `,
                    accentColor
                  )}
                >
                  {renderIcon(icon, "w-5 h-5")}
                </div>
              )}
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {title}
              </h3>
            </div>

            {description && (
              <div className="text-sm text-slate-500 dark:text-slate-400 leading-snug">
                {description}
              </div>
            )}
          </>
        ) : (
          children
        )}
      </div>

      {/* BOTTOM TITAN ACCENT */}
      <span
        className={clsx(
          `
          pointer-events-none absolute bottom-0 left-0 h-[4px] w-full
          bg-gradient-to-r ${accentGradient}
          `
        )}
      />
      <span
        className="
          pointer-events-none absolute bottom-[4px] left-0 h-px w-full
          bg-black/5 dark:bg-white/10
        "
      />
    </>
  );

  if (isLink) {
    return (
      <Link href={href!} className={baseClass}>
        {content}
      </Link>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick?.(e as any);
      }}
      className={baseClass}
    >
      {content}
    </div>
  );
}