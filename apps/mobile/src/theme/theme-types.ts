//====================================
//apps\mobile\src\theme\theme-types.ts
//====================================

export type ThemeMode = 'light' | 'dark';

export type ThemeColor = 'blue' | 'cyan' | 'emerald' | 'green' | 'purple' | 'indigo' | 'orange' | 'amber' | 'rose' | 'red';

export type ThemePalette = {
  name: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
};

export type CustomThemePalette = ThemePalette;

export type ThemeTokens = {
  background: string;
  foreground: string;
  card: string;
  surface: string;
  surfaceSoft: string;
  border: string;
  borderSoft: string;
  textSoft: string;
  textMuted: string;
  inputLabel: string;
  inputText: string;
  inputPlaceholder: string;
  primarySoft: string;
  dangerSoft: string;
  successSoft: string;
};

export type ThemeContextValue = {
  mode: ThemeMode;
  color: ThemeColor;
  palette: ThemePalette;
  customPalette: CustomThemePalette | null;
  tokens: ThemeTokens;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  setColor: (color: ThemeColor) => void;
  setCustomPalette: (palette: CustomThemePalette) => void;
  resetCustomPalette: () => void;
};
