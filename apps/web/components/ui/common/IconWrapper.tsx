//==============================================
// apps/web/components/ui/common/IconWrapper.tsx
//==============================================

"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* =====================================================
   VARIANT
===================================================== */

export type IconWrapperVariant =
  // Neutral
  | "slate"
  | "gray"
  | "zinc"
  | "neutral"
  | "stone"

  // Semantic
  | "red"
  | "orange"
  | "amber"
  | "yellow"
  | "lime"
  | "green"
  | "emerald"
  | "teal"
  | "cyan"
  | "sky"
  | "blue"
  | "indigo"
  | "violet"
  | "purple"
  | "fuchsia"
  | "pink"
  | "rose"

  // Dynamic Theme
  | "primary"
  | "secondary"
  | "accent"
  | "success"
  | "warning"
  | "danger"
  | "info";

/* =====================================================
   PROPS
===================================================== */

interface IconWrapperProps {
  icon: LucideIcon;

  /**
   * Default tetap "slate" agar kompatibel
   * dengan pemakaian lama.
   *
   * Gunakan:
   * - primary
   * - secondary
   * - accent
   * - success
   * - warning
   * - danger
   * - info
   *
   * untuk warna yang mengikuti Theme System.
   */
  variant?: IconWrapperVariant;

  size?: number;

  className?: string;

  /**
   * Optional custom icon class.
   */
  iconClassName?: string;

  /**
   * Optional custom style.
   */
  style?: React.CSSProperties;
}

/* =====================================================
   STATIC COLOR VARIANTS
===================================================== */

const STATIC_VARIANTS: Record<
  Exclude<
    IconWrapperVariant,
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "warning"
    | "danger"
    | "info"
  >,
  string
> = {
  slate:
    "text-slate-600 dark:text-slate-400 bg-slate-500/10 dark:bg-slate-400/10",

  gray:
    "text-gray-600 dark:text-gray-400 bg-gray-500/10 dark:bg-gray-400/10",

  zinc:
    "text-zinc-600 dark:text-zinc-400 bg-zinc-500/10 dark:bg-zinc-400/10",

  neutral:
    "text-neutral-600 dark:text-neutral-400 bg-neutral-500/10 dark:bg-neutral-400/10",

  stone:
    "text-stone-600 dark:text-stone-400 bg-stone-500/10 dark:bg-stone-400/10",

  red:
    "text-red-600 dark:text-red-400 bg-red-500/10 dark:bg-red-400/10",

  orange:
    "text-orange-600 dark:text-orange-400 bg-orange-500/10 dark:bg-orange-400/10",

  amber:
    "text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-400/10",

  yellow:
    "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10 dark:bg-yellow-400/10",

  lime:
    "text-lime-600 dark:text-lime-400 bg-lime-500/10 dark:bg-lime-400/10",

  green:
    "text-green-600 dark:text-green-400 bg-green-500/10 dark:bg-green-400/10",

  emerald:
    "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-400/10",

  teal:
    "text-teal-600 dark:text-teal-400 bg-teal-500/10 dark:bg-teal-400/10",

  cyan:
    "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 dark:bg-cyan-400/10",

  sky:
    "text-sky-600 dark:text-sky-400 bg-sky-500/10 dark:bg-sky-400/10",

  blue:
    "text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-400/10",

  indigo:
    "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 dark:bg-indigo-400/10",

  violet:
    "text-violet-600 dark:text-violet-400 bg-violet-500/10 dark:bg-violet-400/10",

  purple:
    "text-purple-600 dark:text-purple-400 bg-purple-500/10 dark:bg-purple-400/10",

  fuchsia:
    "text-fuchsia-600 dark:text-fuchsia-400 bg-fuchsia-500/10 dark:bg-fuchsia-400/10",

  pink:
    "text-pink-600 dark:text-pink-400 bg-pink-500/10 dark:bg-pink-400/10",

  rose:
    "text-rose-600 dark:text-rose-400 bg-rose-500/10 dark:bg-rose-400/10",
};

/* =====================================================
   DYNAMIC THEME VARIANTS
===================================================== */

const THEME_VARIANTS: Record<
  Extract<
    IconWrapperVariant,
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "warning"
    | "danger"
    | "info"
  >,
  string
> = {
  primary:
    "text-[var(--primary)] bg-[var(--primary)]/[0.10]",

  secondary:
    "text-[var(--secondary)] bg-[var(--secondary)]/[0.10]",

  accent:
    "text-[var(--accent)] bg-[var(--accent)]/[0.10]",

  success:
    "text-[var(--success)] bg-[var(--success)]/[0.10]",

  warning:
    "text-[var(--warning)] bg-[var(--warning)]/[0.10]",

  danger:
    "text-[var(--danger)] bg-[var(--danger)]/[0.10]",

  info:
    "text-[var(--info)] bg-[var(--info)]/[0.10]",
};

/* =====================================================
   COMPONENT
===================================================== */

export default function IconWrapper({
  icon: Icon,
  variant = "slate",
  size = 20,
  className,
  iconClassName,
  style,
}: IconWrapperProps) {
  const isDynamicTheme =
    variant in THEME_VARIANTS;

  const variantClass = isDynamicTheme
    ? THEME_VARIANTS[
        variant as keyof typeof THEME_VARIANTS
      ]
    : STATIC_VARIANTS[
        variant as keyof typeof STATIC_VARIANTS
      ];

  return (
    <div
      className={cn(
        "inline-flex",
        "h-10",
        "w-10",
        "items-center",
        "justify-center",
        "rounded-xl",
        "transition-all",
        "duration-300",
        "shrink-0",
        variantClass,
        className,
      )}
      style={style}
    >
      <Icon
        size={size}
        className={cn(
          "shrink-0",
          iconClassName,
        )}
      />
    </div>
  );
}