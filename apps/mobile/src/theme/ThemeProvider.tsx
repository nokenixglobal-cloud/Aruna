//=======================================
//apps\mobile\src\theme\ThemeProvider.tsx
//=======================================

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { Platform, useColorScheme } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_THEME_COLOR, THEMES } from './themes';
import { applyThemeCssVariables, getThemeTokens, isThemeColor, isThemePalette } from './theme-utils';
import type { CustomThemePalette, ThemeColor, ThemeContextValue, ThemeMode } from './theme-types';

const STORAGE_MODE = 'aruna-theme-mode';
const STORAGE_COLOR = 'aruna-theme-color';
const STORAGE_CUSTOM = 'aruna-theme-custom';

const ThemeContext = createContext<ThemeContextValue | null>(null);

async function readPreference(key: string) {
  if (Platform.OS === 'web') {
    try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
  }
  try { return await SecureStore.getItemAsync(key); } catch { return null; }
}

async function writePreference(key: string, value: string) {
  if (Platform.OS === 'web') {
    try { globalThis.localStorage?.setItem(key, value); } catch { /* Storage may be unavailable. */ }
    return;
  }
  try { await SecureStore.setItemAsync(key, value); } catch { /* Storage may be unavailable. */ }
}

async function removePreference(key: string) {
  if (Platform.OS === 'web') {
    try { globalThis.localStorage?.removeItem(key); } catch { /* Storage may be unavailable. */ }
    return;
  }
  try { await SecureStore.deleteItemAsync(key); } catch { /* Storage may be unavailable. */ }
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const systemMode = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(systemMode === 'dark' ? 'dark' : 'light');
  const [color, setColorState] = useState<ThemeColor>(DEFAULT_THEME_COLOR);
  const [customPalette, setCustomPaletteState] = useState<CustomThemePalette | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([readPreference(STORAGE_MODE), readPreference(STORAGE_COLOR), readPreference(STORAGE_CUSTOM)])
      .then(([savedMode, savedColor, savedCustom]) => {
        if (!active) return;
        if (savedMode === 'light' || savedMode === 'dark') setMode(savedMode);
        else setMode(systemMode === 'dark' ? 'dark' : 'light');
        if (isThemeColor(savedColor)) setColorState(savedColor);
        if (savedCustom) {
          try {
            const parsed: unknown = JSON.parse(savedCustom);
            if (isThemePalette(parsed)) setCustomPaletteState({ ...parsed, name: 'Custom' });
          } catch { /* Ignore a malformed saved palette. */ }
        }
      })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, [systemMode]);

  const palette = customPalette ?? THEMES[color];
  const tokens = useMemo(() => getThemeTokens(mode, palette), [mode, palette]);

  useEffect(() => {
    applyThemeCssVariables(mode, palette, tokens);
  }, [mode, palette, tokens]);

  useEffect(() => {
    if (!ready) return;
    void writePreference(STORAGE_MODE, mode);
    void writePreference(STORAGE_COLOR, color);
    if (customPalette) void writePreference(STORAGE_CUSTOM, JSON.stringify(customPalette));
    else void removePreference(STORAGE_CUSTOM);
  }, [ready, mode, color, customPalette]);

  const toggleMode = useCallback(() => setMode((current) => current === 'light' ? 'dark' : 'light'), []);
  const setColor = useCallback((nextColor: ThemeColor) => {
    setColorState(nextColor);
    setCustomPaletteState(null);
  }, []);
  const setCustomPalette = useCallback((nextPalette: CustomThemePalette) => {
    setCustomPaletteState({ ...nextPalette, name: 'Custom' });
  }, []);
  const resetCustomPalette = useCallback(() => setCustomPaletteState(null), []);

  const value = useMemo<ThemeContextValue>(() => ({
    mode,
    color,
    palette,
    customPalette,
    tokens,
    setMode,
    toggleMode,
    setColor,
    setCustomPalette,
    resetCustomPalette,
  }), [mode, color, palette, customPalette, tokens, toggleMode, setColor, setCustomPalette, resetCustomPalette]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme harus digunakan di dalam ThemeProvider.');
  return context;
}
