//=====================================================
// apps/web/components/ui/theme/theme-types.ts
//=====================================================

/* =====================================================
   THEME MODE
===================================================== */

export type ThemeMode =
  | "light"
  | "dark";


/* =====================================================
   PRESET THEME COLORS
===================================================== */

export type ThemeColor =
  | "blue"
  | "cyan"
  | "emerald"
  | "green"
  | "purple"
  | "indigo"
  | "orange"
  | "amber"
  | "rose"
  | "red";


/* =====================================================
   THEME PALETTE
===================================================== */

export interface ThemePalette {

  /**
   * Nama theme yang ditampilkan pada Theme Menu.
   */
  name: string;

  /**
   * Warna utama aplikasi.
   */
  primary: string;

  /**
   * Warna teks di atas primary.
   */
  primaryForeground: string;

  /**
   * Warna sekunder.
   */
  secondary: string;

  /**
   * Warna teks di atas secondary.
   */
  secondaryForeground: string;

  /**
   * Warna accent / highlight.
   */
  accent: string;

  /**
   * Warna teks di atas accent.
   */
  accentForeground: string;

  /**
   * Semantic colors.
   */
  success: string;
  warning: string;
  danger: string;
  info: string;
}


/* =====================================================
   CUSTOM THEME PALETTE
===================================================== */

/**
 * Palette custom buatan user.
 *
 * Struktur ini sengaja sama dengan ThemePalette
 * agar bisa langsung dipakai oleh theme engine.
 */
export type CustomThemePalette =
  ThemePalette;


/* =====================================================
   THEME CONTEXT
===================================================== */

export interface ThemeContextValue {

  /**
   * Current Light / Dark mode.
   */
  mode: ThemeMode;

  /**
   * Current preset accent color.
   */
  color: ThemeColor;

  /**
   * Palette yang sedang aktif.
   *
   * Bisa berasal dari preset atau custom palette.
   */
  palette: ThemePalette;

  /**
   * Custom palette user.
   *
   * null = menggunakan preset.
   */
  customPalette:
    | CustomThemePalette
    | null;

  /**
   * Mengubah mode secara langsung.
   */
  setMode: (
    mode: ThemeMode,
  ) => void;

  /**
   * Toggle Light <-> Dark.
   */
  toggleMode: () => void;

  /**
   * Mengubah preset accent color.
   */
  setColor: (
    color: ThemeColor,
  ) => void;

  /**
   * Mengubah custom palette.
   */
  setCustomPalette: (
    palette: CustomThemePalette,
  ) => void;

  /**
   * Menghapus custom palette
   * dan kembali ke preset.
   */
  resetCustomPalette: () => void;
}