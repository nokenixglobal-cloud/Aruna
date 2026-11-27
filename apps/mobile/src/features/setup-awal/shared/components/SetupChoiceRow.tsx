//========================================================================
//apps\mobile\src\features\setup-awal\shared\components\SetupChoiceRow.tsx
//========================================================================

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';

export function SetupChoiceRow({ title, subtitle, selected, onPress }: { title: string; subtitle?: string; selected: boolean; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[styles.row, { backgroundColor: selected ? tokens.primarySoft : tokens.card, borderColor: selected ? palette.primary : tokens.borderSoft }]}>
    <View style={[styles.radio, { borderColor: selected ? palette.primary : tokens.border }]}>{selected && <View style={[styles.dot, { backgroundColor: palette.primary }]} />}</View>
    <View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>{!!subtitle && <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{subtitle}</Text>}</View>
  </Pressable>;
}

const styles = StyleSheet.create({
  row: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 8 },
  radio: { width: 16, height: 16, borderWidth: 1.5, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  copy: { flex: 1, gap: 2 },
  title: { fontSize: 12, fontWeight: '600' },
  subtitle: { fontSize: 10, lineHeight: 15 },
});
