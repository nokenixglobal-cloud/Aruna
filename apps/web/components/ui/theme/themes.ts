//=====================================================
// apps/web/components/ui/theme/themes.ts
//=====================================================

import type {
  ThemeColor,
  ThemePalette,
} from "./theme-types";


/* =====================================================
   THEME PALETTES
===================================================== */

export const THEMES: Record<
  ThemeColor,
  ThemePalette
> = {

  blue: {
    name: "Blue",

    primary: "#3B82F6",
    primaryForeground: "#FFFFFF",

    secondary: "#1E40AF",
    secondaryForeground: "#FFFFFF",

    accent: "#60A5FA",
    accentForeground: "#FFFFFF",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#0EA5E9",
  },


  cyan: {
    name: "Cyan",

    primary: "#06B6D4",
    primaryForeground: "#FFFFFF",

    secondary: "#0E7490",
    secondaryForeground: "#FFFFFF",

    accent: "#67E8F9",
    accentForeground: "#083344",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#06B6D4",
  },


  emerald: {
    name: "Emerald",

    primary: "#10B981",
    primaryForeground: "#FFFFFF",

    secondary: "#047857",
    secondaryForeground: "#FFFFFF",

    accent: "#6EE7B7",
    accentForeground: "#064E3B",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#0EA5E9",
  },


  green: {
    name: "Green",

    primary: "#22C55E",
    primaryForeground: "#FFFFFF",

    secondary: "#15803D",
    secondaryForeground: "#FFFFFF",

    accent: "#86EFAC",
    accentForeground: "#14532D",

    success: "#22C55E",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#38BDF8",
  },


  purple: {
    name: "Purple",

    primary: "#8B5CF6",
    primaryForeground: "#FFFFFF",

    secondary: "#6D28D9",
    secondaryForeground: "#FFFFFF",

    accent: "#C4B5FD",
    accentForeground: "#312E81",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#38BDF8",
  },


  indigo: {
    name: "Indigo",

    primary: "#6366F1",
    primaryForeground: "#FFFFFF",

    secondary: "#4338CA",
    secondaryForeground: "#FFFFFF",

    accent: "#A5B4FC",
    accentForeground: "#312E81",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#38BDF8",
  },


  orange: {
    name: "Orange",

    primary: "#F97316",
    primaryForeground: "#FFFFFF",

    secondary: "#C2410C",
    secondaryForeground: "#FFFFFF",

    accent: "#FDBA74",
    accentForeground: "#7C2D12",

    success: "#10B981",
    warning: "#FACC15",
    danger: "#EF4444",
    info: "#38BDF8",
  },


  amber: {
    name: "Amber",

    primary: "#F59E0B",
    primaryForeground: "#FFFFFF",

    secondary: "#B45309",
    secondaryForeground: "#FFFFFF",

    accent: "#FCD34D",
    accentForeground: "#78350F",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#EF4444",
    info: "#38BDF8",
  },


  rose: {
    name: "Rose",

    primary: "#F43F5E",
    primaryForeground: "#FFFFFF",

    secondary: "#BE123C",
    secondaryForeground: "#FFFFFF",

    accent: "#FDA4AF",
    accentForeground: "#4C0519",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#E11D48",
    info: "#38BDF8",
  },


  red: {
    name: "Red",

    primary: "#EF4444",
    primaryForeground: "#FFFFFF",

    secondary: "#B91C1C",
    secondaryForeground: "#FFFFFF",

    accent: "#FCA5A5",
    accentForeground: "#450A0A",

    success: "#10B981",
    warning: "#F59E0B",
    danger: "#DC2626",
    info: "#38BDF8",
  },

};


/* =====================================================
   DEFAULT THEME
===================================================== */

export const DEFAULT_THEME_COLOR: ThemeColor =
  "emerald";


/* =====================================================
   CREATE CUSTOM PALETTE
===================================================== */

/**
 * Membuat palette custom berdasarkan salah satu
 * preset yang sudah tersedia.
 *
 * Nanti ThemeCustomizer cukup mengubah warna
 * yang diperlukan tanpa kehilangan semantic colors.
 */
export function createCustomPalette(
  baseColor: ThemeColor = DEFAULT_THEME_COLOR,
  overrides: Partial<ThemePalette> = {},
): ThemePalette {

  return {
    ...THEMES[baseColor],
    ...overrides,
    name: "Custom",
  };

}