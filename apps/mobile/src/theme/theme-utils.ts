//====================================
//apps\mobile\src\theme\theme-utils.ts
//====================================

import type { ThemeColor, ThemeMode, ThemePalette, ThemeTokens } from './theme-types';

export function hexToRgba(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  if (!/^[\da-f]{6}$/i.test(normalized)) return hex;
  const red = parseInt(normalized.slice(0, 2), 16);
  const green = parseInt(normalized.slice(2, 4), 16);
  const blue = parseInt(normalized.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function getThemeTokens(mode: ThemeMode, palette: ThemePalette): ThemeTokens {
  const dark = mode === 'dark';
  return {
    background: dark ? '#020617' : '#FFFFFF',
    foreground: dark ? '#F8FAFC' : '#0F172A',
    card: dark ? '#0F172A' : '#FFFFFF',
    surface: dark ? '#020617' : '#FFFFFF',
    surfaceSoft: dark ? '#0F172A' : '#F8FAFC',
    border: dark ? '#334155' : '#E5E7EB',
    borderSoft: dark ? '#334155' : '#E5E7EB',
    textSoft: dark ? 'rgba(248, 250, 252, 0.65)' : 'rgba(15, 23, 42, 0.72)',
    textMuted: dark ? 'rgba(248, 250, 252, 0.45)' : 'rgba(15, 23, 42, 0.58)',
    inputLabel: dark ? '#CBD5E1' : '#1E293B',
    inputText: dark ? '#F8FAFC' : '#0F172A',
    inputPlaceholder: '#64748B',
    primarySoft: hexToRgba(palette.primary, dark ? 0.15 : 0.12),
    dangerSoft: hexToRgba(palette.danger, 0.12),
    successSoft: hexToRgba(palette.success, 0.12),
  };
}

export function applyThemeCssVariables(mode: ThemeMode, palette: ThemePalette, tokens: ThemeTokens) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.themeMode = mode;
  root.classList.toggle('dark', mode === 'dark');
  root.classList.toggle('light', mode === 'light');

  const variables: Record<string, string> = {
    '--bg': tokens.background,
    '--fg': tokens.foreground,
    '--card': tokens.card,
    '--border': tokens.border,
    '--surface': tokens.surface,
    '--surface-soft': tokens.surfaceSoft,
    '--border-soft': tokens.borderSoft,
    '--brand-primary': palette.primary,
    '--brand-primary-hover': palette.secondary,
    '--brand-primary-soft': tokens.primarySoft,
    '--primary': palette.primary,
    '--primary-foreground': palette.primaryForeground,
    '--secondary': palette.secondary,
    '--secondary-foreground': palette.secondaryForeground,
    '--accent': palette.accent,
    '--accent-foreground': palette.accentForeground,
    '--theme-primary': palette.primary,
    '--theme-secondary': palette.secondary,
    '--theme-accent': palette.accent,
    '--theme-primary-foreground': palette.primaryForeground,
    '--theme-secondary-foreground': palette.secondaryForeground,
    '--theme-accent-foreground': palette.accentForeground,
    '--text-soft': tokens.textSoft,
    '--text-muted': tokens.textMuted,
    '--input-label': tokens.inputLabel,
    '--input-text': tokens.inputText,
    '--input-placeholder': tokens.inputPlaceholder,
    '--success': palette.success,
    '--warning': palette.warning,
    '--danger': palette.danger,
    '--info': palette.info,
    '--color-success': palette.success,
    '--color-warning': palette.warning,
    '--color-danger': palette.danger,
    '--color-info': palette.info,
    '--chart-text-color': tokens.foreground,
    '--chart-grid-color': mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
  };
  Object.entries(variables).forEach(([name, value]) => root.style.setProperty(name, value));
}

export function isThemeColor(value: unknown): value is ThemeColor {
  return typeof value === 'string' && ['blue', 'cyan', 'emerald', 'green', 'purple', 'indigo', 'orange', 'amber', 'rose', 'red'].includes(value);
}

export function isThemePalette(value: unknown): value is ThemePalette {
  if (!value || typeof value !== 'object') return false;
  const palette = value as Record<string, unknown>;
  return ['primary', 'primaryForeground', 'secondary', 'secondaryForeground', 'accent', 'accentForeground', 'success', 'warning', 'danger', 'info']
    .every((key) => typeof palette[key] === 'string' && /^#[\da-f]{6}$/i.test(palette[key] as string));
}
