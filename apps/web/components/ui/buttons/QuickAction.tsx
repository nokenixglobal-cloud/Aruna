//======================================================
// D:\aruna\apps\web\components\ui\buttons\QuickAction.tsx
//======================================================

"use client";

import Link from "next/link";
import clsx from "clsx";
import { LucideIcon } from "lucide-react";
import React from "react";

interface QuickActionProps {
  href?: string;
  icon?: LucideIcon;
  label: string;
  onClick?: () => void;

  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  iconPosition?: "left" | "right";

  badge?: number | string;
  fullWidth?: boolean;

  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit";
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
  disabled = false,
  loading = false,
  type = "button",
  className,
}: QuickActionProps) {
  const isDisabled = disabled || loading;

  // ===== SIZE =====
  const sizeClass = {
    sm: "px-3 py-2 text-xs rounded-lg",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-6 py-3 text-base rounded-xl",
  }[size];

  // ===== BASE STYLE =====
  const baseClass = clsx(
    className,
    "relative group inline-flex items-center justify-center gap-2 overflow-hidden",
    "font-semibold transition-all duration-300 ease-out",
    "active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-emerald-400/50",
    sizeClass,
    fullWidth && "w-full",
    isDisabled && "opacity-60 cursor-not-allowed pointer-events-none",

    variant === "primary" && [
      "bg-gradient-to-r from-cyan-600 to-emerald-500 text-white",
      "shadow-[0_6px_24px_-6px_rgba(16,185,129,0.55)]",
      "hover:shadow-[0_8px_30px_-6px_rgba(16,185,129,0.7)]",
    ],

    variant === "secondary" && [
      "bg-white/70 text-gray-800 backdrop-blur-xl border border-black/5",
      "dark:bg-slate-900/40 dark:text-gray-200 dark:border-white/10",
      "hover:bg-white hover:border-black/10 hover:text-gray-900",
    ],

    variant === "ghost" && [
      "bg-transparent text-gray-700 dark:text-gray-300",
      "hover:bg-black/5 dark:hover:bg-white/10",
    ],

    variant === "danger" && [
      "bg-gradient-to-r from-rose-600 to-red-500 text-white",
      "shadow-[0_6px_24px_-6px_rgba(239,68,68,0.5)]",
      "hover:shadow-[0_8px_30px_-6px_rgba(239,68,68,0.65)]",
    ]
  );

  const glowClass = clsx(
    "absolute -inset-1 rounded-xl opacity-0 blur-xl transition-opacity duration-700",
    variant === "primary" && "bg-emerald-400/40 group-hover:opacity-60",
    variant === "secondary" && "bg-cyan-300/10 group-hover:opacity-40",
    variant === "ghost" && "bg-white/10 group-hover:opacity-20",
    variant === "danger" && "bg-red-400/30 group-hover:opacity-50"
  );

  const iconClass = clsx(
    "w-[18px] h-[18px] transition-transform duration-300 group-hover:scale-110",
    variant === "primary" && "drop-shadow-[0_0_6px_rgba(255,255,255,0.7)]",
    variant === "secondary" && "text-cyan-600 dark:text-emerald-400",
    variant === "danger" && "text-white"
  );

  const content = (
    <>
      <span className={glowClass} />

      <span className="relative z-10 inline-flex items-center gap-2">
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <>
            {Icon && iconPosition === "left" && <Icon className={iconClass} />}
            <span>{label}</span>
            {Icon && iconPosition === "right" && <Icon className={iconClass} />}
          </>
        )}

        {badge && (
          <span className="ml-2 px-2 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
            {badge}
          </span>
        )}
      </span>
    </>
  );

  if (href && !isDisabled) {
    return (
      <Link href={href} className={baseClass}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={baseClass}
      onClick={onClick}
      disabled={isDisabled}
    >
      {content}
    </button>
  );
}
