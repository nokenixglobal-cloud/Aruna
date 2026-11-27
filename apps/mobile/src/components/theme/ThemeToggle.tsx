//================================================
//apps\mobile\src\components\theme\ThemeToggle.tsx
//================================================

import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/theme';

type ThemeToggleProps = { compact?: boolean };

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { mode, toggleMode, palette, tokens } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={mode === 'dark' ? 'Aktifkan light mode' : 'Aktifkan dark mode'} onPress={toggleMode} style={[styles.button, compact && styles.compact, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
      <Text style={[styles.icon, { color: palette.primary }]}>{mode === 'dark' ? '☼' : '☾'}</Text>
      {!compact && <Text style={[styles.label, { color: tokens.foreground }]}>{mode === 'dark' ? 'Dark' : 'Light'}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: 1, borderRadius: 11, paddingHorizontal: 12 },
  compact: { width: 38, minHeight: 38, paddingHorizontal: 0, borderRadius: 12 },
  icon: { fontSize: 19, lineHeight: 22, fontWeight: '700' },
  label: { fontSize: 11, fontWeight: '700' },
});
