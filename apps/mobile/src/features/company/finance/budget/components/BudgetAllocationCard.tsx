//===================================================================================
//apps\mobile\src\features\company\finance\budget\components\BudgetAllocationCard.tsx
//===================================================================================
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { BudgetAllocation } from '../types/budget.types';
import { formatBudgetCurrency } from '../utils/budget.utils';

export function BudgetAllocationCard({ allocation, children, onRemove }: { allocation: BudgetAllocation; children?: ReactNode; onRemove?: () => void }) {
  const { palette, tokens } = useTheme();
  const total = allocation.items.reduce((sum, item) => sum + Number(item.budget_amount ?? 0), 0);
  return <View style={[styles.allocation, { borderBottomColor: tokens.borderSoft }]}>
    <View style={styles.header}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={15} tintColor={palette.primary} /></View><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{allocation.name}</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>{allocation.items.length} item · {formatBudgetCurrency(total)}</Text></View>{onRemove && <Pressable accessibilityRole="button" accessibilityLabel={`Hapus alokasi ${allocation.name}`} onPress={onRemove}><Text style={[styles.remove, { color: palette.danger }]}>Hapus</Text></Pressable>}</View>
    {children}
  </View>;
}

const styles = StyleSheet.create({ allocation: { gap: 7, paddingBottom: 9, borderBottomWidth: StyleSheet.hairlineWidth }, header: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, copy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '800' }, subtitle: { fontSize: 8 }, remove: { fontSize: 8, fontWeight: '800' } });
