//======================================================
// apps/web/components/ui/admin/constants.ts
//======================================================

import type {
  AdminStatColor,
} from "./types";

/* =====================================================
   COLORS
===================================================== */

export const ADMIN_COLORS: Record<
  AdminStatColor,
  {
    bg: string;
    icon: string;
  }
> = {

  primary: {
    bg: "bg-[var(--brand-primary-soft)]",
    icon: "text-[var(--primary)]",
  },

  blue: {
    bg: "bg-blue-50 dark:bg-blue-500/10",
    icon: "text-blue-600 dark:text-blue-400",
  },

  emerald: {
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    icon: "text-emerald-600 dark:text-emerald-400",
  },

  orange: {
    bg: "bg-orange-50 dark:bg-orange-500/10",
    icon: "text-orange-600 dark:text-orange-400",
  },

  purple: {
    bg: "bg-purple-50 dark:bg-purple-500/10",
    icon: "text-purple-600 dark:text-purple-400",
  },

  rose: {
    bg: "bg-rose-50 dark:bg-rose-500/10",
    icon: "text-rose-600 dark:text-rose-400",
  },

  cyan: {
    bg: "bg-cyan-50 dark:bg-cyan-500/10",
    icon: "text-cyan-600 dark:text-cyan-400",
  },

  amber: {
    bg: "bg-amber-50 dark:bg-amber-500/10",
    icon: "text-amber-600 dark:text-amber-400",
  },

};