//=====================================================
// apps/web/lib/api/user-preferences.ts
//=====================================================

import type {
  CustomThemePalette,
  ThemeColor,
  ThemeMode,
} from "@/components/ui/theme/theme-types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api";

// =====================================================
// TYPES
// =====================================================

export interface UserPreferences {
  notifications_enabled: boolean;
  notification_categories: NotificationCategories;
  notification_sound_enabled: boolean;
  notification_sound_type: NotificationSoundType;

  theme_mode?: ThemeMode;

  theme_color?: ThemeColor;

  custom_theme?: CustomThemePalette | null;
}

export type NotificationSoundType = "soft_chime" | "double_chime" | "warm_bell" | "gentle_ping";

export interface NotificationCategories {
  transaksi: boolean;
  chat: boolean;
  promo: boolean;
  system: boolean;
}

export const DEFAULT_NOTIFICATION_CATEGORIES: NotificationCategories = {
  transaksi: true,
  chat: true,
  promo: true,
  system: true,
};

export interface UpdateUserPreferencesPayload {
  notifications_enabled?: boolean;
  notification_categories?: NotificationCategories;
  notification_sound_enabled?: boolean;
  notification_sound_type?: NotificationSoundType;
}

export interface UpdateThemePreferencesPayload {
  theme_mode?: ThemeMode;

  theme_color?: ThemeColor;

  custom_theme?: CustomThemePalette | null;
}

type ApiResponse = Record<string, unknown>;

// =====================================================
// RESPONSE PARSER
// =====================================================

async function parseResponse(
  response: Response,
): Promise<ApiResponse> {
  try {
    const data: unknown =
      await response.json();

    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data)
    ) {
      return data as ApiResponse;
    }

    return {};
  } catch {
    return {};
  }
}

// =====================================================
// MESSAGE
// =====================================================

function getMessage(
  data: ApiResponse,
  fallback: string,
): string {
  const message = data.message;

  return typeof message === "string"
    ? message
    : fallback;
}

// =====================================================
// GET USER PREFERENCES
// GET /core/user-preferences
// =====================================================

export async function getUserPreferences(): Promise<UserPreferences> {
  const response = await fetch(
    `${API_URL}/core/user-preferences`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    },
  );

  const data =
    await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(
        data,
        "Gagal mengambil preferensi pengguna",
      ),
    );
  }

  return {
    notifications_enabled:
      data.notifications_enabled !== false,

    notification_categories: normalizeNotificationCategories(data.notification_categories),
    notification_sound_enabled: data.notification_sound_enabled === true,
    notification_sound_type: normalizeNotificationSoundType(data.notification_sound_type),

    theme_mode:
      data.theme_mode === "light" ||
      data.theme_mode === "dark"
        ? data.theme_mode
        : undefined,

    theme_color:
      typeof data.theme_color === "string"
        ? (data.theme_color as ThemeColor)
        : undefined,

    custom_theme:
      data.custom_theme &&
      typeof data.custom_theme === "object"
        ? (data.custom_theme as CustomThemePalette)
        : null,
  };
}

// =====================================================
// UPDATE USER PREFERENCES
// PUT /core/user-preferences
// =====================================================

export async function updateUserPreferences(
  payload: UpdateUserPreferencesPayload,
): Promise<UserPreferences> {
  const response = await fetch(
    `${API_URL}/core/user-preferences`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const data =
    await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(
        data,
        "Gagal menyimpan preferensi pengguna",
      ),
    );
  }

  return {
    notifications_enabled:
      data.notifications_enabled !== false,
    notification_categories: normalizeNotificationCategories(data.notification_categories),
    notification_sound_enabled: data.notification_sound_enabled === true,
    notification_sound_type: normalizeNotificationSoundType(data.notification_sound_type),
  };
}

function normalizeNotificationSoundType(value: unknown): NotificationSoundType {
  return value === "double_chime" || value === "warm_bell" || value === "gentle_ping"
    ? value
    : "soft_chime";
}

function normalizeNotificationCategories(value: unknown): NotificationCategories {
  const categories = value && typeof value === "object"
    ? value as Record<string, unknown>
    : {};
  return {
    transaksi: categories.transaksi !== false,
    chat: categories.chat !== false,
    promo: categories.promo !== false,
    system: categories.system !== false,
  };
}

// =====================================================
// UPDATE THEME
// PUT /core/user-preferences/theme
// =====================================================

export async function updateThemePreferences(
  payload: UpdateThemePreferencesPayload,
): Promise<ApiResponse> {
  const response = await fetch(
    `${API_URL}/core/user-preferences/theme`,
    {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  const data =
    await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      getMessage(
        data,
        "Gagal menyimpan tema",
      ),
    );
  }

  return data;
}

// =====================================================
// RESET CUSTOM THEME
// PUT /core/user-preferences/theme
// =====================================================

export async function resetCustomTheme(): Promise<ApiResponse> {
  return updateThemePreferences({
    custom_theme: null,
  });
}
