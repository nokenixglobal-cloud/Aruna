//==================================
//apps\mobile\src\constants\icons.ts
//==================================

import * as LucideIcons from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

const ICON_NAME_ALIASES: Record<string, string> = {
  dashboard: 'LayoutDashboard',
  'bar-chart': 'BarChart3',
  'map-pin': 'MapPinned',
  chat: 'MessageCircle',
  trash: 'Trash2',
  close: 'X',
  'chart-column': 'ChartNoAxesColumn',
  'chart-combined': 'ChartNoAxesCombined',
  'map-pin-location': 'MapPin',
  loader: 'LoaderCircle',
};

const iconComponents = LucideIcons as unknown as Record<string, LucideIcon>;

function toComponentName(value: string) {
  return value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join('');
}

/** Resolve the icon key stored in core.menus to its Lucide React Native component. */
export function getIcon(name?: string | null): LucideIcon {
  const key = name?.trim();
  if (!key) return LucideIcons.CircleHelp;

  const normalizedKey = key.toLowerCase().replace(/[\s_]+/g, '-');
  const componentName = ICON_NAME_ALIASES[normalizedKey] ?? toComponentName(key);
  return iconComponents[componentName] ?? iconComponents[`${componentName}Icon`] ?? LucideIcons.CircleHelp;
}

/** Known web icon aliases, useful for selectors that need to display stored keys. */
export const ICON_ALIASES = ICON_NAME_ALIASES;
