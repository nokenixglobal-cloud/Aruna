//=============================================================
//apps\mobile\src\components\ui\cards\AppModuleShortcutCard.tsx
//=============================================================
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { AppCard } from './AppCard';
import { useTheme } from '@/theme';

export type AppModuleShortcutCardProps = {
  title: string;
  description: string;
  icon?: SymbolViewProps['name'];
  iconNode?: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/** Compact, full-width shortcut used to open sections in a module dashboard. */
export function AppModuleShortcutCard({ title, description, icon, iconNode, onPress, disabled = false, accessibilityLabel }: AppModuleShortcutCardProps) {
  const { palette, tokens } = useTheme();
  const renderedIcon = iconNode ?? (icon ? <SymbolView name={icon} size={16} tintColor={palette.primary} /> : null);
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? `Buka ${title}`} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.pressable, (pressed || disabled) && styles.pressed]}>
    <AppCard padding={9} radius={7} style={[styles.card, { borderColor: tokens.borderSoft }]}>
      <View style={[styles.iconWell, { backgroundColor: tokens.primarySoft }]}>{renderedIcon}</View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
        <Text numberOfLines={1} style={[styles.description, { color: tokens.textSoft }]}>{description}</Text>
      </View>
      <View style={[styles.arrowWell, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={13} tintColor={tokens.textSoft} /></View>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({
  pressable: { width: '100%' },
  pressed: { opacity: 0.74 },
  card: { minHeight: 54, width: '100%', flexDirection: 'row', alignItems: 'center', gap: 9 },
  iconWell: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 10, fontWeight: '800' },
  description: { fontSize: 8, lineHeight: 11 },
  arrowWell: { width: 23, height: 23, alignItems: 'center', justifyContent: 'center', borderRadius: 6 },
});
