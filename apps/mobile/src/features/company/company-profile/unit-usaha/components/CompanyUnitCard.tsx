//==========================================================================================
//apps\mobile\src\features\company\company-profile\unit-usaha\components\CompanyUnitCard.tsx
//==========================================================================================
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { CompanyUnit } from '../types/company-unit.types';

export function CompanyUnitCard({ unit, onPress }: { unit: CompanyUnit; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={`Lihat detail ${unit.unit_name || 'unit usaha'}`} onPress={onPress}><AppCard padding={10} radius={11} style={styles.card}>
    {unit.unit_logo ? <Image source={{ uri: unit.unit_logo }} style={styles.logo} resizeMode="contain" /> : <View style={[styles.logo, styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={17} tintColor={palette.primary} /></View>}
    <View style={styles.copy}><Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{unit.unit_name || 'Unit usaha'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{unit.tagline || unit.slug || 'Informasi unit usaha'}</Text></View>
    <View style={[styles.statusPill, { backgroundColor: unit.is_active === false ? tokens.surfaceSoft : tokens.primarySoft }]}><Text style={[styles.statusText, { color: unit.is_active === false ? tokens.textSoft : palette.primary }]}>{unit.is_active === false ? 'Nonaktif' : 'Aktif'}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </AppCard></Pressable>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 8 }, logo: { width: 32, height: 32, borderRadius: 8 }, logoFallback: { alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, statusPill: { borderRadius: 20, paddingHorizontal: 7, paddingVertical: 4 }, statusText: { fontSize: 7, fontWeight: '800' } });
