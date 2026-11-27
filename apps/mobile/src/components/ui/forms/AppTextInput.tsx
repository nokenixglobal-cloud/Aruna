//====================================================
//apps\mobile\src\components\ui\forms\AppTextInput.tsx
//====================================================

import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { FormFieldShell } from './FormFieldShell';

export type AppTextInputProps = Omit<TextInputProps, 'editable'> & {
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
  required?: boolean;
  helperText?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: 'default' | 'soft' | 'ghost';
  density?: 'compact' | 'regular';
  containerStyle?: StyleProp<ViewStyle>;
  editable?: boolean;
};

/** Premium theme-aware text input with field label, hint, error, and accessory slots. */
export function AppTextInput({
  label,
  labelStyle,
  required,
  helperText,
  error,
  leading,
  trailing,
  variant = 'soft',
  density = 'regular',
  containerStyle,
  style,
  editable = true,
  placeholderTextColor,
  onFocus,
  onBlur,
  accessibilityLabel,
  ...inputProps
}: AppTextInputProps) {
  const { palette, tokens } = useTheme();
  const [focused, setFocused] = useState(false);
  const backgroundColor = variant === 'ghost' ? 'transparent' : variant === 'default' ? tokens.surface : tokens.surfaceSoft;
  const borderColor = error ? palette.danger : focused ? palette.primary : tokens.borderSoft;

  return (
    <FormFieldShell label={label} required={required} helperText={helperText} error={error} labelStyle={labelStyle}>
      <View style={[styles.control, density === 'compact' && styles.compactControl, { backgroundColor, borderColor, opacity: editable ? 1 : 0.58 }, focused && styles.focused, containerStyle]}>
        {leading && <View style={styles.accessory}>{leading}</View>}
        <TextInput
          {...inputProps}
          editable={editable}
          accessibilityLabel={accessibilityLabel ?? label}
          placeholderTextColor={placeholderTextColor ?? tokens.inputPlaceholder}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[styles.input, density === 'compact' && styles.compactInput, { color: tokens.inputText }, style]}
        />
        {trailing && <View style={styles.accessory}>{trailing}</View>}
      </View>
    </FormFieldShell>
  );
}

const styles = StyleSheet.create({
  control: { width: '100%', minHeight: 43, flexDirection: 'row', alignItems: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 10, gap: 8 },
  compactControl: { minHeight: 43, borderRadius: 8, paddingHorizontal: 10, gap: 8 },
  focused: { borderWidth: 1.5 },
  input: { flex: 1, minWidth: 0, minHeight: 41, paddingVertical: 0, fontSize: 12, lineHeight: 18 },
  compactInput: { minHeight: 41, fontSize: 12, lineHeight: 18 },
  accessory: { alignItems: 'center', justifyContent: 'center' },
});
