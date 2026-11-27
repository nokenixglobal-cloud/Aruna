import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { AppButton, type AppButtonVariant } from '@/components/ui/buttons/AppButton';
import { AppCard, type AppCardProps } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';

export type AppEmptyStateProps = {
  title: string;
  description: string;
  icon?: SymbolViewProps['name'];
  iconNode?: ReactNode;
  actionLabel?: string;
  actionAccessibilityLabel?: string;
  actionVariant?: AppButtonVariant;
  onAction?: () => void;
  tone?: AppCardProps['tone'];
  style?: StyleProp<ViewStyle>;
};

/** Compact, theme-aware empty state for lists and feature screens. */
export function AppEmptyState({
  title,
  description,
  icon = { ios: 'tray', android: 'inbox', web: 'inbox' },
  iconNode,
  actionLabel,
  actionAccessibilityLabel,
  actionVariant = 'outline',
  onAction,
  tone = 'card',
  style,
}: AppEmptyStateProps) {
  const { palette, tokens } = useTheme();
  const showAction = Boolean(actionLabel && onAction);

  return (
    <AppCard padding={13} radius={8} tone={tone} style={[styles.card, style]}>
      <View style={[styles.iconWell, { backgroundColor: tokens.primarySoft }]}>
        {iconNode ?? <SymbolView name={icon} size={18} tintColor={palette.primary} />}
      </View>
      <Text style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
      <Text style={[styles.description, { color: tokens.textSoft }]}>{description}</Text>
      {showAction && <AppButton title={actionLabel} accessibilityLabel={actionAccessibilityLabel ?? actionLabel} size="small" variant={actionVariant} onPress={onAction} style={styles.action} />}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', justifyContent: 'center', gap: 5 },
  iconWell: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginBottom: 1 },
  title: { fontSize: 11, lineHeight: 15, fontWeight: '800', textAlign: 'center' },
  description: { maxWidth: 280, fontSize: 8, lineHeight: 13, textAlign: 'center' },
  action: { marginTop: 3 },
});
