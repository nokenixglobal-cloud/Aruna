//===============================================================================
//apps\mobile\src\features\company\finance\budget\components\BudgetRecordCard.tsx
//===============================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { Budget } from '../types/budget.types';
import { budgetPeriodLabel, budgetRealization, budgetTotal, formatBudgetCurrency } from '../utils/budget.utils';
import { BudgetStatusBadge } from './BudgetStatusBadge';

export function BudgetRecordCard({ budget, onPress, caption }: { budget: Budget; onPress: () => void; caption?: string }) {
  const { palette, tokens } = useTheme();
  const total = budgetTotal(budget);
  const realization = budgetRealization(budget);
  const progress = total > 0 ? Math.min(100, realization / total * 100) : 0;
  const categoryCount = new Set((budget.allocations ?? []).flatMap((allocation) => (allocation.items ?? []).map((item) => item.expense_category_id || `allocation-${allocation.id}`))).size;
  const typeCount = (budget.allocations ?? []).reduce((sum, allocation) => sum + (allocation.items ?? []).length, 0);
  return <Pressable accessibilityRole="button" accessibilityLabel={`Buka anggaran ${budget.name || 'Anggaran'}`} onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
    <AppCard padding={11} radius={8} style={styles.card}>
      <View style={styles.top}><View style={styles.nameBlock}><Text numberOfLines={2} style={[styles.name, { color: tokens.foreground }]}>{budget.name || 'Anggaran'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{budgetPeriodLabel(budget.period_month, budget.period_year)}</Text>{caption ? <Text style={[styles.caption, { color: tokens.textSoft }]}>{caption}</Text> : null}<Text style={[styles.caption, { color: tokens.textSoft }]}>{categoryCount} kategori · {typeCount} jenis</Text></View><BudgetStatusBadge status={budget.status} /></View>
      <View style={styles.amounts}><View style={styles.amountBlock}><Text style={[styles.label, { color: tokens.textSoft }]}>Pagu</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[styles.amount, { color: palette.primary }]}>{formatBudgetCurrency(total)}</Text></View><View style={[styles.amountBlock, styles.realization]}><Text style={[styles.label, { color: tokens.textSoft }]}>Realisasi</Text><Text numberOfLines={1} adjustsFontSizeToFit style={[styles.amount, { color: palette.success }]}>{formatBudgetCurrency(realization)}</Text></View><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} /></View>
      <View style={[styles.track, { backgroundColor: tokens.surfaceSoft }]}><View style={[styles.fill, { width: `${progress}%`, backgroundColor: progress >= 100 ? palette.warning : palette.primary }]} /></View>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({ card: { gap: 10 }, top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, nameBlock: { flex: 1, minWidth: 0, gap: 3 }, name: { fontSize: 11, lineHeight: 15, fontWeight: '800' }, caption: { fontSize: 8 }, amounts: { flexDirection: 'row', alignItems: 'center', gap: 9 }, amountBlock: { flex: 1, minWidth: 0, gap: 3 }, realization: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: '#8884', paddingLeft: 9 }, label: { fontSize: 7 }, amount: { fontSize: 10, fontWeight: '800' }, track: { height: 4, overflow: 'hidden', borderRadius: 4 }, fill: { height: '100%', borderRadius: 4 } });
