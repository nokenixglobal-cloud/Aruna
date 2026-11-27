//====================================================================================
//apps\mobile\src\components\marketplace\products\MarketplaceProductSectionHeading.tsx
//====================================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  icon: string;
  onPress?: () => void;
};

export function MarketplaceProductSectionHeading({ title, subtitle, icon, onPress }: Props) {
  const { palette, tokens } = useTheme();
  const content = (
    <>
      <View style={[styles.iconTile, { backgroundColor: tokens.primarySoft }]}>
        <Text style={[styles.icon, { color: palette.primary }]}>{icon}</Text>
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{title}</Text>
        <Text numberOfLines={1} ellipsizeMode="tail" style={[styles.subtitle, { color: tokens.textSoft }]}>{subtitle}</Text>
      </View>
      {onPress ? <Text style={[styles.chevron, { color: palette.primary }]}>›</Text> : null}
    </>
  );

  if (onPress) {
    return <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${subtitle}`} onPress={onPress} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>{content}</Pressable>;
  }

  return <View style={styles.container}>{content}</View>;
}

const styles = StyleSheet.create({
  container: { minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconTile: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 18, lineHeight: 22, fontWeight: '800' },
  copy: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontSize: 15, lineHeight: 19, fontWeight: '800' },
  subtitle: { fontSize: 10, lineHeight: 12 },
  chevron: { fontSize: 24, lineHeight: 28, fontWeight: '500', paddingHorizontal: 2 },
  pressed: { opacity: 0.72 },
});
