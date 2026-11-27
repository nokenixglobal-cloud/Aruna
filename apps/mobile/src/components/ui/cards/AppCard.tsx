//===============================================
//apps\mobile\src\components\ui\cards\AppCard.tsx
//===============================================

import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/theme';

export type AppCardProps = PropsWithChildren<ViewProps> & {
  padding?: number;
  radius?: number;
  tone?: 'card' | 'surface' | 'soft';
  bordered?: boolean;
};

/** Shared, theme-aware surface for cards and grouped content. */
export function AppCard({
  children,
  padding = 14,
  radius = 12,
  tone = 'card',
  bordered = true,
  style,
  ...viewProps
}: AppCardProps) {
  const { tokens } = useTheme();
  const backgroundColor = tone === 'soft' ? tokens.surfaceSoft : tone === 'surface' ? tokens.surface : tokens.card;

  return (
    <View
      {...viewProps}
      style={[
        styles.base,
        { backgroundColor, borderColor: tokens.border, borderRadius: radius, borderWidth: bordered ? StyleSheet.hairlineWidth : 0, padding },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ base: { minWidth: 0 } });
