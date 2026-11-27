//=======================================================
//apps\mobile\src\components\ui\buttons\AppIconButton.tsx
//=======================================================

import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { AppButton, type AppButtonSize, type AppButtonVariant } from './AppButton';

type AppIconButtonProps = PropsWithChildren<{
  label: string;
  hint?: string;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}>;

/** Theme-aware icon-only action with a screen-reader label. */
export function AppIconButton({ label, hint, variant = 'outline', size = 'medium', onPress, style, children }: AppIconButtonProps) {
  return (
    <AppButton
      accessibilityLabel={label}
      accessibilityHint={hint ?? label}
      onPress={onPress}
      variant={variant}
      size={size}
      style={[styles.iconButton, style]}
    >
      {children}
    </AppButton>
  );
}

const styles = {
  iconButton: { width: 44, minWidth: 44, height: 44, minHeight: 44, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 10 } as const,
};
