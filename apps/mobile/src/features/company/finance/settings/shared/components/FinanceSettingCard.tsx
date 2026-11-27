//==========================================================================================
//apps\mobile\src\features\company\finance\settings\shared\components\FinanceSettingCard.tsx
//==========================================================================================
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { FinanceSettingRecord } from '../types/finance-setting.types';

export function FinanceSettingCard({ item, onEdit, onToggle, busy = false }: { item: FinanceSettingRecord; onEdit: () => void; onToggle: (value: boolean) => void; busy?: boolean }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.card, { borderBottomColor: tokens.borderSoft }]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Ubah ${item.name}`} onPress={onEdit} style={({ pressed }) => [styles.copy, { opacity: pressed ? 0.75 : 1 }]}>
      <View style={styles.titleRow}><Text numberOfLines={2} style={[styles.title, { color: tokens.foreground }]}>{item.name}</Text></View>
      {!!item.summary && <Text style={[styles.summary, { color: palette.primary }]}>{item.summary}</Text>}
      {!!item.description && <Text numberOfLines={2} style={[styles.description, { color: tokens.textSoft }]}>{item.description}</Text>}
    </Pressable>
    <Switch value={item.isActive} onValueChange={onToggle} disabled={busy} trackColor={{ true: palette.primary }} accessibilityLabel={`${item.isActive ? 'Nonaktifkan' : 'Aktifkan'} ${item.name}`} />
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </View>;
}

const styles = StyleSheet.create({ card: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 2, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth }, copy: { flex: 1, gap: 4 }, titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, title: { flex: 1, fontSize: 10, fontWeight: '800' }, summary: { fontSize: 8, fontWeight: '700' }, description: { fontSize: 8, lineHeight: 12 } });
