//================================================================================
//apps\mobile\src\features\company\finance\budget\components\BudgetStatusBadge.tsx
//================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { budgetStatusLabel } from '../utils/budget.utils';
import type { BudgetStatus } from '../types/budget.types';

export function BudgetStatusBadge({ status }: { status?: BudgetStatus | string | null }) {
  const { palette, tokens } = useTheme();
  const color = status === 'active' ? palette.success : status === 'closed' || status === 'revised' ? tokens.textMuted : status === 'draft' ? palette.warning : palette.info;
  return <View style={[styles.badge, { backgroundColor: `${color}18`, borderColor: `${color}35` }]}><View style={[styles.dot, { backgroundColor: color }]} /><Text style={[styles.label, { color }]}>{budgetStatusLabel(status)}</Text></View>;
}

const styles = StyleSheet.create({ badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 4 }, dot: { width: 5, height: 5, borderRadius: 3 }, label: { fontSize: 8, fontWeight: '800' } });
