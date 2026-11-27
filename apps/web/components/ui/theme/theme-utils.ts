//=====================================================
// apps/web/components/ui/theme/theme-utils.ts
//=====================================================

import type {
  ThemeMode,
  ThemePalette,
} from "./theme-types";

/* =====================================================
   APPLY THEME PALETTE
===================================================== */

export function applyThemePalette(
  palette: ThemePalette,
) {
  const root = document.documentElement;

  /* ===================================================
     CORE THEME
  =================================================== */

  root.style.setProperty(
    "--primary",
    palette.primary,
  );

  root.style.setProperty(
    "--primary-foreground",
    palette.primaryForeground,
  );

  root.style.setProperty(
    "--secondary",
    palette.secondary,
  );

  root.style.setProperty(
    "--secondary-foreground",
    palette.secondaryForeground,
  );

  root.style.setProperty(
    "--accent",
    palette.accent,
  );

  root.style.setProperty(
    "--accent-foreground",
    palette.accentForeground,
  );

  /* ===================================================
     ARUNA BRAND
  =================================================== */

  root.style.setProperty(
    "--brand-primary",
    palette.primary,
  );

  root.style.setProperty(
    "--brand-primary-hover",
    palette.secondary,
  );

  root.style.setProperty(
    "--brand-primary-soft",
    hexToRgba(
      palette.primary,
      0.12,
    ),
  );

  root.style.setProperty(
    "--border-soft",
    hexToRgba(
      palette.primary,
      0.15,
    ),
  );

  /* ===================================================
     THEME ALIASES
  =================================================== */

  root.style.setProperty(
    "--theme-primary",
    palette.primary,
  );

  root.style.setProperty(
    "--theme-secondary",
    palette.secondary,
  );

  root.style.setProperty(
    "--theme-accent",
    palette.accent,
  );

  root.style.setProperty(
    "--theme-primary-foreground",
    palette.primaryForeground,
  );

  root.style.setProperty(
    "--theme-secondary-foreground",
    palette.secondaryForeground,
  );

  root.style.setProperty(
    "--theme-accent-foreground",
    palette.accentForeground,
  );

  /* ===================================================
     SEMANTIC COLORS
  =================================================== */

  root.style.setProperty(
    "--success",
    palette.success,
  );

  root.style.setProperty(
    "--warning",
    palette.warning,
  );

  root.style.setProperty(
    "--danger",
    palette.danger,
  );

  root.style.setProperty(
    "--info",
    palette.info,
  );

  /* ===================================================
     SEMANTIC ALIASES
  =================================================== */

  root.style.setProperty(
    "--color-success",
    palette.success,
  );

  root.style.setProperty(
    "--color-warning",
    palette.warning,
  );

  root.style.setProperty(
    "--color-danger",
    palette.danger,
  );

  root.style.setProperty(
    "--color-info",
    palette.info,
  );
}


/* =====================================================
   APPLY LIGHT / DARK MODE
===================================================== */

export function applyThemeMode(
  mode: ThemeMode,
) {
  const root =
    document.documentElement;

  root.classList.toggle(
    "dark",
    mode === "dark",
  );

  root.classList.toggle(
    "light",
    mode === "light",
  );

  root.dataset.themeMode =
    mode;
}


/* =====================================================
   HEX → RGBA
===================================================== */

function hexToRgba(
  hex: string,
  alpha: number,
) {
  const normalized =
    hex.replace(
      "#",
      "",
    );

  if (
    normalized.length !== 6
  ) {
    return hex;
  }

  const r =
    parseInt(
      normalized.slice(
        0,
        2,
      ),
      16,
    );

  const g =
    parseInt(
      normalized.slice(
        2,
        4,
      ),
      16,
    );

  const b =
    parseInt(
      normalized.slice(
        4,
        6,
      ),
      16,
    );

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}