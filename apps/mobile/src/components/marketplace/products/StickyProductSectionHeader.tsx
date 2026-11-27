//==============================================================================
//apps\mobile\src\components\marketplace\products\StickyProductSectionHeader.tsx
//==============================================================================

import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';

type StickyProductSectionHeaderProps = {
  title: string;
  icon: string;
};

export function StickyProductSectionHeader({ title, icon }: StickyProductSectionHeaderProps) {
  const { palette, tokens } = useTheme();
  const colors = { background: tokens.background, text: tokens.foreground, accent: palette.primary, border: tokens.borderSoft };

  return (
    <View pointerEvents="none" style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <Text style={[styles.icon, { color: colors.accent }]}>{icon}</Text>
      <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 42, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 20, textAlign: 'center', fontSize: 18, lineHeight: 22, fontWeight: '800' },
  title: { fontSize: 14, lineHeight: 19, fontWeight: '800' },
});
