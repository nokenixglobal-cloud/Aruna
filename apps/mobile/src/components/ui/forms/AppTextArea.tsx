//===================================================
//apps\mobile\src\components\ui\forms\AppTextArea.tsx
//===================================================

import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, type StyleProp, type TextStyle } from 'react-native';
import { useTheme } from '@/theme';
import { FormFieldShell } from './FormFieldShell';

export type AppTextAreaProps = Omit<TextInputProps, 'multiline' | 'editable'> & {
  label?: string;
  labelStyle?: StyleProp<TextStyle>;
  required?: boolean;
  helperText?: string;
  error?: string;
  editable?: boolean;
  minHeight?: number;
};

/** Multi-line field styled to match AppTextInput and the global theme. */
export function AppTextArea({ label, labelStyle, required, helperText, error, editable = true, minHeight = 120, style, placeholderTextColor, onFocus, onBlur, accessibilityLabel, ...inputProps }: AppTextAreaProps) {
  const { palette, tokens } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <FormFieldShell label={label} required={required} helperText={helperText} error={error} labelStyle={labelStyle}>
      <TextInput
        {...inputProps}
        multiline
        editable={editable}
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={placeholderTextColor ?? tokens.inputPlaceholder}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        style={[styles.input, { minHeight, color: tokens.inputText, backgroundColor: tokens.surfaceSoft, borderColor: error ? palette.danger : focused ? palette.primary : tokens.borderSoft, opacity: editable ? 1 : 0.58 }, style]}
      />
    </FormFieldShell>
  );
}

const styles = StyleSheet.create({ input: { width: '100%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 10, fontSize: 12, lineHeight: 18, textAlignVertical: 'top' } });
