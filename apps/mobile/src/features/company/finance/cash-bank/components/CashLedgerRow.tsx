import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { useTheme } from '@/theme';
import type { CashLedgerEntry } from '../types/cash-bank.types';
import { formatCashBankCurrency, formatCashBankDate } from '../utils/cash-bank.utils';

export function CashLedgerRow({ entry }: { entry: CashLedgerEntry }) {
  const { palette, tokens } = useTheme(); const incoming = entry.amount_in > 0; const amount = incoming ? entry.amount_in : entry.amount_out;
  return <View style={[styles.row, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.icon, { backgroundColor: incoming ? `${palette.success}15` : `${palette.danger}15` }]}><SymbolView name={incoming ? { ios: 'arrow.down.left', android: 'south_west', web: 'south_west' } : { ios: 'arrow.up.right', android: 'north_east', web: 'north_east' }} size={14} tintColor={incoming ? palette.success : palette.danger} /></View><View style={styles.copy}><Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{entry.description || entry.source_type || 'Mutasi akun'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{[formatCashBankDate(entry.posting_date), entry.source_type, entry.source_reference].filter(Boolean).join(' · ')}</Text></View><Text numberOfLines={1} style={[styles.amount, { color: incoming ? palette.success : palette.danger }]}>{incoming ? '+' : '−'}{formatCashBankCurrency(amount)}</Text></View>;
}
const styles = StyleSheet.create({ row: { minHeight: 53, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 7 }, icon: { width: 27, height: 27, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }, copy: { flex: 1, minWidth: 0, gap: 3 }, title: { fontSize: 9, fontWeight: '800' }, caption: { fontSize: 7.5 }, amount: { maxWidth: '40%', fontSize: 8.5, fontWeight: '900', textAlign: 'right' } });
