//===================================================
//apps\mobile\src\components\ui\forms\AppCheckbox.tsx
//===================================================

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

export type AppCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppCheckbox({ checked, onChange, label, disabled = false, style }: AppCheckboxProps) {
  const { palette, tokens } = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked, disabled }} disabled={disabled} onPress={() => onChange(!checked)} style={({ pressed }) => [styles.row, { opacity: disabled ? 0.55 : pressed ? 0.78 : 1 }, style]}>
      <View style={[styles.box, { backgroundColor: checked ? palette.primary : tokens.card, borderColor: checked ? palette.primary : tokens.border }]}>
        {checked && <Text style={[styles.check, { color: palette.primaryForeground }]}>✓</Text>}
      </View>
      {label && <View style={styles.label}>{label}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  box: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderRadius: 6, marginTop: 1 },
  check: { fontSize: 13, lineHeight: 16, fontWeight: '900' },
  label: { flex: 1, minWidth: 0 },
});
