//===========================================================
//apps\mobile\src\components\ui\cards\AppStickyActionCard.tsx
//===========================================================
import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { AppCard } from './AppCard';
import { useTheme } from '@/theme';

export type AppStickyActionCardProps = PropsWithChildren<{
  /** Style for the sticky dock surrounding the card. */
  dockStyle?: StyleProp<ViewStyle>;
  /** Style for the card surface and its content layout. */
  style?: StyleProp<ViewStyle>;
  padding?: number;
  radius?: number;
}>;

/** Bottom action dock for persistent totals and primary actions below a scrollable screen. */
export function AppStickyActionCard({ children, dockStyle, style, padding = 8, radius = 8 }: AppStickyActionCardProps) {
  const { tokens } = useTheme();

  return (
    <View style={[styles.dock, { backgroundColor: tokens.background }, dockStyle]}>
      <AppCard padding={padding} radius={radius} style={[styles.card, style]}>
        {children}
      </AppCard>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: 7, paddingTop: 4, paddingBottom: 4 },
  card: {
    minHeight: 54,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
});
