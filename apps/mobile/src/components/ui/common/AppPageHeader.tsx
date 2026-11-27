//======================================================
//apps\mobile\src\components\ui\common\AppPageHeader.tsx
//======================================================
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';

export type AppPageHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  onBack?: () => void;
  backAccessibilityLabel?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  titleColor?: string;
  titleFontSize?: number;
  subtitleFontSize?: number;
  style?: StyleProp<ViewStyle>;
};

/** Shared mobile page header for titles, context captions, navigation, and page actions. */
export function AppPageHeader({
  title,
  subtitle,
  onBack,
  backAccessibilityLabel = 'Kembali',
  leading,
  trailing,
  titleColor,
  titleFontSize = 13,
  subtitleFontSize = 9,
  style,
}: AppPageHeaderProps) {
  const { tokens } = useTheme();

  return (
    <View style={[styles.container, { borderBottomColor: tokens.border }, style]}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backAccessibilityLabel}
          onPress={onBack}
          hitSlop={6}
          style={({ pressed }) => [styles.backButton, { backgroundColor: pressed ? tokens.borderSoft : tokens.surfaceSoft }]}
        >
          <SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={17} tintColor={tokens.foreground} />
        </Pressable>
      ) : leading}

      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, { color: titleColor ?? tokens.foreground, fontSize: titleFontSize }]}>{title}</Text>
        {!!subtitle && <Text numberOfLines={1} style={[styles.subtitle, { color: tokens.textSoft, fontSize: subtitleFontSize }]}>{subtitle}</Text>}
      </View>

      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  backButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  copy: { flex: 1, minWidth: 0 },
  title: { fontSize: 13, fontWeight: '800' },
  subtitle: { fontSize: 9, lineHeight: 12, marginTop: 1, fontWeight: '500' },
});
