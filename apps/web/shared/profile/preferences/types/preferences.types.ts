// ============================================================
// apps\web\shared\profile\preferences\types\preferences.types.ts
// ============================================================

import type {
  CustomThemePalette,
  ThemeColor,
  ThemeMode,
} from "@/components/ui/theme/theme-types";

/* ============================================================
   PREFERENCES SURFACE
============================================================ */

/**
 * Menentukan tempat PreferencesPage digunakan.
 *
 * marketplace
 * → Public / Marketplace
 *
 * company
 * → Admin / Company
 *
 * system
 * → Super Admin / System
 */
export type PreferencesSurface =
  | "marketplace"
  | "company"
  | "system";

/* ============================================================
   USER PREFERENCES RESPONSE
============================================================ */

export interface UserPreferencesResponse {
  theme_mode?: ThemeMode;

  theme_color?: ThemeColor;

  custom_theme?:
    | CustomThemePalette
    | null;

  notifications_enabled?: boolean;
}

/* ============================================================
   USER PREFERENCES UPDATE
============================================================ */

export interface UserPreferencesUpdate {
  notifications_enabled?: boolean;
}

/* ============================================================
   THEME PREFERENCES UPDATE
============================================================ */

export interface ThemePreferencesUpdate {
  theme_mode?: ThemeMode;

  theme_color?: ThemeColor;

  custom_theme?:
    | CustomThemePalette
    | null;
}

/* ============================================================
   PREFERENCES PAGE PROPS
============================================================ */

export interface PreferencesPageProps {
  /**
   * Context tempat halaman digunakan.
   *
   * Tidak digunakan untuk menentukan permission.
   * Permission tetap harus divalidasi oleh server.
   */
  surface?: PreferencesSurface;

  /**
   * Judul utama halaman.
   */
  title?: string;

  /**
   * Deskripsi halaman.
   */
  subtitle?: string;

  /**
   * Label kecil di atas judul.
   */
  eyebrow?: string;

  /**
   * URL tombol kembali.
   *
   * Jika tidak diberikan, tombol kembali
   * dapat disembunyikan.
   */
  backHref?: string;

  /**
   * Label tombol kembali.
   */
  backLabel?: string;

  /**
   * Menampilkan konfigurasi notifikasi.
   */
  showNotifications?: boolean;

  /**
   * Menampilkan ThemeCustomizer.
   */
  showThemeCustomizer?: boolean;

  /**
   * Menampilkan live preview warna.
   */
  showLivePreview?: boolean;

  /**
   * Menampilkan preset ThemeColorPicker.
   */
  showThemeColorPicker?: boolean;

  /**
   * Menampilkan mode Light / Dark.
   */
  showThemeMode?: boolean;

  /**
   * Menampilkan save bar.
   */
  showSaveBar?: boolean;

  /**
   * Tambahan class untuk root page.
   */
  className?: string;
}

/* ============================================================
   PREFERENCES SAVE STATE
============================================================ */

export type PreferencesSaveStatus =
  | "idle"
  | "saving"
  | "success"
  | "error";

/* ============================================================
   PREFERENCES STATE
============================================================ */

export interface PreferencesState {
  notificationsEnabled: boolean;

  saveStatus: PreferencesSaveStatus;

  saveMessage: string;
}

/* ============================================================
   DEFAULT PAGE CONFIG
============================================================ */

export interface PreferencesSurfaceConfig {
  eyebrow: string;

  title: string;

  subtitle: string;

  defaultBackHref?: string;

  defaultBackLabel: string;

  showNotifications: boolean;

  showThemeCustomizer: boolean;

  showLivePreview: boolean;

  showThemeColorPicker: boolean;

  showThemeMode: boolean;

  showSaveBar: boolean;
}

/* ============================================================
   SURFACE CONFIGURATION
============================================================ */

/**
 * Konfigurasi visual default per surface.
 *
 * Ini hanya menentukan UX/UI default.
 * Bukan authorization atau permission.
 */
export const PREFERENCES_SURFACE_CONFIG: Record<
  PreferencesSurface,
  PreferencesSurfaceConfig
> = {
  /* ========================================================
     MARKETPLACE / PUBLIC
  ======================================================== */

  marketplace: {
    eyebrow:
      "Personalization",

    title:
      "Preferensi Tampilan",

    subtitle:
      "Sesuaikan mode, warna, dan pengalaman aplikasi sesuai kenyamanan Anda.",

    defaultBackHref:
      "/profile",

    defaultBackLabel:
      "Kembali",

    showNotifications:
      true,

    showThemeCustomizer:
      true,

    showLivePreview:
      true,

    showThemeColorPicker:
      true,

    showThemeMode:
      true,

    showSaveBar:
      true,
  },

  /* ========================================================
     COMPANY ADMIN
  ======================================================== */

  company: {
    eyebrow:
      "Workspace Personalization",

    title:
      "Preferensi Workspace",

    subtitle:
      "Sesuaikan tampilan dan pengalaman workspace agar bekerja lebih nyaman dan konsisten.",

    defaultBackHref:
      "/dashboard",

    defaultBackLabel:
      "Kembali",

    showNotifications:
      true,

    showThemeCustomizer:
      true,

    showLivePreview:
      true,

    showThemeColorPicker:
      true,

    showThemeMode:
      true,

    showSaveBar:
      true,
  },

  /* ========================================================
     SYSTEM / SUPER ADMIN
  ======================================================== */

  system: {
    eyebrow:
      "System Personalization",

    title:
      "System Preferences",

    subtitle:
      "Sesuaikan tampilan dan pengalaman administrasi sistem sesuai preferensi Anda.",

    defaultBackHref:
      "/admin",

    defaultBackLabel:
      "Kembali",

    showNotifications:
      true,

    showThemeCustomizer:
      true,

    showLivePreview:
      true,

    showThemeColorPicker:
      true,

    showThemeMode:
      true,

    showSaveBar:
      true,
  },
};

/* ============================================================
   DEFAULTS
============================================================ */

export const DEFAULT_PREFERENCES_STATE: PreferencesState = {
  notificationsEnabled:
    true,

  saveStatus:
    "idle",

  saveMessage:
    "",
};