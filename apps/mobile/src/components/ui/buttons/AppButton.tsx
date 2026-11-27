//===================================================
//apps\mobile\src\components\ui\buttons\AppButton.tsx
//===================================================

import type { PropsWithChildren } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';

export type AppButtonVariant = 'primary' | 'outline' | 'secondary' | 'ghost';
export type AppButtonSize = 'small' | 'medium' | 'large';

export type AppButtonProps = Omit<PressableProps, 'children' | 'style'> & PropsWithChildren<{
  title?: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  labelNumberOfLines?: number;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}>;

/** Shared button with theme-aware variants and accessible loading/disabled states. */
export function AppButton({
  children,
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  labelNumberOfLines,
  style,
  textStyle,
  ...pressableProps
}: AppButtonProps) {
  const { palette, tokens } = useTheme();
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const backgroundColor = isPrimary ? palette.primary : isSecondary ? tokens.surfaceSoft : 'transparent';
  const foregroundColor = isPrimary ? palette.primaryForeground : isSecondary ? tokens.foreground : palette.primary;
  const borderColor = isPrimary ? palette.primary : isSecondary ? tokens.border : palette.primary;
  const label = title ?? (typeof children === 'string' ? children : undefined);

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        sizeStyles[size],
        { backgroundColor, borderColor, borderWidth: variant === 'ghost' ? 0 : StyleSheet.hairlineWidth, opacity: disabled || loading ? 0.62 : pressed ? 0.82 : 1 },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={foregroundColor} /> : typeof children === 'string' || children == null
        ? <Text numberOfLines={labelNumberOfLines} style={[styles.label, { color: foregroundColor }, textStyle]}>{label}</Text>
        : children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start', minWidth: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 9 },
  fullWidth: { alignSelf: 'stretch' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '700', textAlign: 'center' },
});

const sizeStyles = StyleSheet.create({
  small: { minHeight: 34, paddingHorizontal: 11, paddingVertical: 7 },
  medium: { minHeight: 42, paddingHorizontal: 14, paddingVertical: 10 },
  large: { minHeight: 48, paddingHorizontal: 16, paddingVertical: 12 },
});
