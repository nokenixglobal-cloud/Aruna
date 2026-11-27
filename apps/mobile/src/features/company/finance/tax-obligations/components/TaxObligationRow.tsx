import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { TaxObligationRecord } from '../types/tax-obligation.types';
import { formatTaxCurrency, formatTaxDate, taxStatusLabel } from '../utils/tax-obligation.utils';

export function TaxObligationRow({ row, onPress }: { row: TaxObligationRecord; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const accent = row.status === 'PAID' ? palette.success : row.status === 'OVERDUE' ? palette.danger : palette.info;
  return <Pressable accessibilityRole="button" accessibilityLabel={`Detail ${row.tax_name} masa ${row.period}`} onPress={onPress} style={({ pressed }) => [styles.row, { borderBottomColor: tokens.borderSoft, opacity: pressed ? 0.7 : 1 }]}><View style={[styles.icon, { backgroundColor: `${accent}16` }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={15} tintColor={accent} /></View><View style={styles.copy}><Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{row.tax_name}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{row.tax_code} · {row.tax_category} · Masa {row.period}</Text><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>Jatuh tempo {formatTaxDate(row.due_date)}</Text></View><View style={styles.amountGroup}><Text numberOfLines={1} style={[styles.amount, { color: tokens.foreground }]}>{formatTaxCurrency(row.outstanding_amount)}</Text><Text style={[styles.status, { color: accent }]}>{taxStatusLabel(row.status)}</Text></View><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} /></Pressable>;
}

const styles = StyleSheet.create({ row: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, icon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, name: { fontSize: 9, fontWeight: '900' }, meta: { fontSize: 7, lineHeight: 10 }, amountGroup: { maxWidth: '39%', alignItems: 'flex-end', gap: 3 }, amount: { fontSize: 8, fontWeight: '900' }, status: { fontSize: 7, fontWeight: '800' } });
