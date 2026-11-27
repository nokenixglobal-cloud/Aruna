import { apiRequest } from '@/lib/api';
import type { CustomThemePalette, ThemeColor, ThemeMode } from '@/theme';

export type UserPreferences = {
  theme_mode?: ThemeMode;
  theme_color?: ThemeColor;
  custom_theme?: CustomThemePalette | null;
  notifications_enabled?: boolean;
};

function unwrap<T>(payload: any): T {
  return (payload?.data ?? payload) as T;
}

export async function getUserPreferences(token: string): Promise<UserPreferences> {
  return unwrap<UserPreferences>(await apiRequest<unknown>('/core/user-preferences', token));
}

export async function saveThemePreferences(token: string, preferences: Pick<UserPreferences, 'theme_mode' | 'theme_color' | 'custom_theme'>) {
  return unwrap(await apiRequest<unknown>('/core/user-preferences/theme', token, {
    method: 'PUT',
    body: JSON.stringify(preferences),
  }));
}

export async function saveNotificationPreferences(token: string, enabled: boolean) {
  return unwrap(await apiRequest<unknown>('/core/user-preferences', token, {
    method: 'PUT',
    body: JSON.stringify({ notifications_enabled: enabled }),
  }));
}
