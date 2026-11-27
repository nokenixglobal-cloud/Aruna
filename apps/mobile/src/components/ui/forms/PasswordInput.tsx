//=====================================================
//apps\mobile\src\components\ui\forms\PasswordInput.tsx
//=====================================================

import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme';
import { AppTextInput, type AppTextInputProps } from './AppTextInput';

export type PasswordInputProps = Omit<AppTextInputProps, 'secureTextEntry' | 'trailing'>;

/** Password field with the familiar eye / eye-off toggle used by the web form. */
export function PasswordInput({ ...props }: PasswordInputProps) {
  const [show, setShow] = useState(false);
  const { palette, tokens } = useTheme();
  const label = show ? 'Sembunyikan password' : 'Tampilkan password';

  return (
    <AppTextInput
      {...props}
      secureTextEntry={!show}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint="Mengubah visibilitas password"
          accessibilityState={{ selected: show }}
          onPress={() => setShow((current) => !current)}
          hitSlop={8}
          style={({ pressed }) => [styles.toggle, { backgroundColor: pressed ? tokens.primarySoft : 'transparent' }]}
        >
          <View pointerEvents="none">
            <SymbolView
              name={{ ios: show ? 'eye' : 'eye.slash', android: show ? 'visibility' : 'visibility_off', web: show ? 'visibility' : 'visibility_off' }}
              size={19}
              weight="medium"
              tintColor={palette.primary}
              fallback={<View style={[styles.fallbackEye, { borderColor: palette.primary }]}><View style={[styles.fallbackPupil, { backgroundColor: palette.primary }]} /></View>}
            />
          </View>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  fallbackEye: { width: 19, height: 13, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderRadius: 10 },
  fallbackPupil: { width: 5, height: 5, borderRadius: 3 },
});
