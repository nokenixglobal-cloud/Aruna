//=============================================================================
//apps\mobile\src\features\company\finance\budget\components\BudgetItemCard.tsx
//=============================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import type { BudgetItem } from '../types/budget.types';
import { formatBudgetCurrency } from '../utils/budget.utils';

export function BudgetItemCard({ item, onPress, categoryStart = false }: { item: BudgetItem; onPress?: () => void; categoryStart?: boolean }) {
  const { palette, tokens } = useTheme();
  const realization = Number(item.realization_total ?? 0);
  const total = Number(item.budget_amount ?? 0);
  const content = <View style={[styles.row, { borderBottomColor: tokens.borderSoft, borderTopColor: tokens.borderSoft }, categoryStart && styles.categoryStart]}>
    <View style={styles.copy}><Text style={[styles.category, { color: tokens.textSoft }]}>{item.expense_category_name || 'Kategori'}</Text><Text style={[styles.title, { color: tokens.foreground }]}>{item.expense_type_name || 'Jenis pengeluaran'}</Text>{item.note ? <Text style={[styles.note, { color: tokens.textSoft }]}>{item.note}</Text> : null}</View><View style={styles.amounts}><Text style={[styles.amount, { color: palette.primary }]}>{formatBudgetCurrency(total)}</Text><Text style={[styles.realization, { color: palette.success }]}>Realisasi {formatBudgetCurrency(realization)}</Text></View>
  </View>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`Buka ${item.expense_type_name || 'item anggaran'}`} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>{content}</Pressable> : content;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth }, categoryStart: { marginTop: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, category: { fontSize: 7 }, title: { fontSize: 9, fontWeight: '800' }, note: { fontSize: 8, lineHeight: 12 }, amounts: { alignItems: 'flex-end', gap: 3 }, amount: { fontSize: 9, fontWeight: '800' }, realization: { fontSize: 7 } });
