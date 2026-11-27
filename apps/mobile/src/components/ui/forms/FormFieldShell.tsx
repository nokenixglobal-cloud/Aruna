//======================================================
//apps\mobile\src\components\ui\forms\FormFieldShell.tsx
//======================================================

import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

export type FormFieldShellProps = PropsWithChildren<{
  label?: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}>;

export function FormFieldShell({ label, required = false, helperText, error, style, labelStyle, children }: FormFieldShellProps) {
  const { palette, tokens } = useTheme();
  return (
    <View style={[styles.field, style]}>
      {!!label && <Text style={[styles.label, { color: tokens.inputLabel }, labelStyle]}>{label}{required && <Text style={{ color: palette.danger }}> *</Text>}</Text>}
      {children}
      {!!(error || helperText) && <Text accessibilityRole={error ? 'alert' : undefined} style={[styles.message, { color: error ? palette.danger : tokens.textSoft }]}>{error || helperText}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { width: '100%', gap: 7 },
  label: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  message: { fontSize: 11, lineHeight: 16 },
});
