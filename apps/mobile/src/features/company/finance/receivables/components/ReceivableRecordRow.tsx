import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { ReceivableRecord } from '../types/receivable.types';
import { formatReceivableCurrency, formatReceivableDate, receivableStatusLabel } from '../utils/receivable.utils';

export function ReceivableRecordRow({ row, onPress }: { row: ReceivableRecord; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const statusColor = row.status === 'PAID' ? palette.success : row.status === 'OVERDUE' ? palette.danger : palette.info;
  return <Pressable accessibilityRole="button" accessibilityLabel={`Detail piutang ${row.customer_name}`} onPress={onPress} style={({ pressed }) => [styles.row, { borderBottomColor: tokens.borderSoft, opacity: pressed ? 0.7 : 1 }]}>
    <View style={[styles.icon, { backgroundColor: row.origin === 'OPERATIONAL' ? tokens.primarySoft : `${palette.info}16` }]}><SymbolView name={{ ios: row.origin === 'OPERATIONAL' ? 'cart' : 'doc.text', android: row.origin === 'OPERATIONAL' ? 'shopping_cart' : 'description', web: row.origin === 'OPERATIONAL' ? 'shopping_cart' : 'description' }} size={15} tintColor={row.origin === 'OPERATIONAL' ? palette.primary : palette.info} /></View>
    <View style={styles.copy}><Text numberOfLines={1} style={[styles.customer, { color: tokens.foreground }]}>{row.customer_name}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{[row.reference_no || row.source_label, row.unit_name].filter(Boolean).join(' · ')}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>Jatuh tempo {formatReceivableDate(row.due_date)}</Text></View>
    <View style={styles.amountGroup}><Text numberOfLines={1} style={[styles.amount, { color: tokens.foreground }]}>{formatReceivableCurrency(row.outstanding_amount)}</Text><Text style={[styles.status, { color: statusColor }]}>{receivableStatusLabel(row.status)}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
  </Pressable>;
}

const styles = StyleSheet.create({ row: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, icon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, customer: { fontSize: 9, fontWeight: '900' }, meta: { fontSize: 7, lineHeight: 10 }, amountGroup: { maxWidth: '39%', alignItems: 'flex-end', gap: 3 }, amount: { fontSize: 8, fontWeight: '900' }, status: { fontSize: 7, fontWeight: '800' } });
