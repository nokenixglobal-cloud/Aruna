//=====================================================
// apps/web/components/ui/theme/ThemeProvider.tsx
//=====================================================

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  CustomThemePalette,
  ThemeColor,
  ThemeContextValue,
  ThemeMode,
} from "./theme-types";

import {
  DEFAULT_THEME_COLOR,
  THEMES,
} from "./themes";

import {
  applyThemeMode,
  applyThemePalette,
} from "./theme-utils";


/* =====================================================
   STORAGE
===================================================== */

const STORAGE_MODE =
  "aruna-theme-mode";

const STORAGE_COLOR =
  "aruna-theme-color";

const STORAGE_CUSTOM =
  "aruna-theme-custom";


/* =====================================================
   DEFAULTS
===================================================== */

const DEFAULT_MODE: ThemeMode =
  "light";


/* =====================================================
   CONTEXT
===================================================== */

const ThemeContext =
  createContext<
    ThemeContextValue | undefined
  >(undefined);


/* =====================================================
   PROVIDER
===================================================== */

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {

  const [mode, setMode] =
    useState<ThemeMode>(
      DEFAULT_MODE,
    );

  const [color, setColor] =
    useState<ThemeColor>(
      DEFAULT_THEME_COLOR,
    );

  const [customPalette, setCustomPaletteState] =
    useState<CustomThemePalette | null>(
      null,
    );


  /* ===================================================
     LOAD SAVED THEME
  =================================================== */

  useLayoutEffect(() => {

    try {

      const savedMode =
        localStorage.getItem(
          STORAGE_MODE,
        );

      const savedColor =
        localStorage.getItem(
          STORAGE_COLOR,
        );

      const savedCustom =
        localStorage.getItem(
          STORAGE_CUSTOM,
        );


      /* -----------------------------------------------
         MODE
      ------------------------------------------------ */

      if (
        savedMode === "light" ||
        savedMode === "dark"
      ) {

        setMode(
          savedMode,
        );

      } else {

        const prefersDark =
          window.matchMedia(
            "(prefers-color-scheme: dark)",
          ).matches;

        setMode(
          prefersDark
            ? "dark"
            : "light",
        );

      }


      /* -----------------------------------------------
         PRESET COLOR
      ------------------------------------------------ */

      if (
        savedColor &&
        Object.prototype.hasOwnProperty.call(
          THEMES,
          savedColor,
        )
      ) {

        setColor(
          savedColor as ThemeColor,
        );

      }


      /* -----------------------------------------------
         CUSTOM PALETTE
      ------------------------------------------------ */

      if (savedCustom) {

        try {

          const parsed =
            JSON.parse(
              savedCustom,
            );

          if (
            parsed &&
            typeof parsed === "object" &&
            typeof parsed.primary === "string" &&
            typeof parsed.secondary === "string" &&
            typeof parsed.accent === "string"
          ) {

            setCustomPaletteState(
              parsed as CustomThemePalette,
            );

          }

        } catch {
          // Invalid custom palette.
        }

      }

    } catch {

      /*
       * localStorage / matchMedia
       * tidak tersedia atau gagal.
       *
       * Gunakan default.
       */

    }

  }, []);


  /* ===================================================
     APPLY MODE
  =================================================== */

  useEffect(() => {

    applyThemeMode(
      mode,
    );

    try {

      localStorage.setItem(
        STORAGE_MODE,
        mode,
      );

    } catch {
      // Ignore storage error
    }

  }, [
    mode,
  ]);


  /* ===================================================
     ACTIVE PALETTE
  =================================================== */

  const activePalette = useMemo(
    () => customPalette ?? THEMES[color],
    [customPalette, color],
  );


  /* ===================================================
     APPLY PALETTE
  =================================================== */

  useEffect(() => {

    if (!activePalette) {
      return;
    }

    applyThemePalette(
      activePalette,
    );

  }, [
    activePalette,
  ]);


  /* ===================================================
     SAVE PRESET COLOR
  =================================================== */

  useEffect(() => {

    try {

      localStorage.setItem(
        STORAGE_COLOR,
        color,
      );

    } catch {
      // Ignore storage error
    }

  }, [
    color,
  ]);


  /* ===================================================
     TOGGLE MODE
  =================================================== */

  const toggleMode = useCallback(() => {
    setMode((current) =>
      current === "light"
        ? "dark"
        : "light",
    );
  }, []);


  /* ===================================================
     SET PRESET COLOR
  =================================================== */
  const handleSetColor = useCallback(
    (nextColor: ThemeColor) => {
      setColor(nextColor);

      /*
      * Ketika user memilih preset,
      * custom palette dinonaktifkan.
      */

      setCustomPaletteState(null);

      try {
        localStorage.removeItem(
          STORAGE_CUSTOM,
        );
      } catch {
        // Ignore storage error
      }
    },
    [],
  );


  /* ===================================================
     SET CUSTOM PALETTE
  =================================================== */

  const setCustomPalette = useCallback(
    (
      palette: CustomThemePalette,
    ) => {
      setCustomPaletteState(
        palette,
      );

      try {
        localStorage.setItem(
          STORAGE_CUSTOM,
          JSON.stringify(palette),
        );
      } catch {
        // Ignore storage error
      }
    },
    [],
  );


  /* ===================================================
     RESET CUSTOM PALETTE
  =================================================== */

  const resetCustomPalette = useCallback(
    () => {
      setCustomPaletteState(null);

      try {
        localStorage.removeItem(
          STORAGE_CUSTOM,
        );
      } catch {
        // Ignore storage error
      }
    },
    [],
  );


  /* ===================================================
     CONTEXT VALUE
  =================================================== */
  const value = useMemo(
    () => ({
      mode,

      color,

      palette:
        activePalette,

      customPalette,

      setMode,

      toggleMode,

      setColor:
        handleSetColor,

      setCustomPalette,

      resetCustomPalette,
    }),
    [
      mode,
      color,
      activePalette,
      customPalette,
      toggleMode,
      handleSetColor,
      setCustomPalette,
      resetCustomPalette,
    ],
  );


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <ThemeContext.Provider
      value={value}
    >

      {children}

    </ThemeContext.Provider>

  );

}


/* =====================================================
   HOOK
===================================================== */

export function useTheme() {

  const context =
    useContext(
      ThemeContext,
    );

  if (!context) {

    throw new Error(
      "useTheme must be used inside ThemeProvider.",
    );

  }

  return context;

}