import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useTheme } from '@/theme';
import type { ExpenseRecord } from '../types/expense.types';
import { formatExpenseCurrency, formatExpenseDate } from '../utils/expense.utils';

export function ExpenseRecordRow({ record, onDelete }: { record: ExpenseRecord; onDelete?: () => void }) {
  const { palette, tokens } = useTheme();
  const [detailsOpen, setDetailsOpen] = useState(false);
  return <>
    <View style={[styles.row, { borderBottomColor: tokens.borderSoft }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Lihat pengeluaran ${record.expense_type_name || record.description || ''}`} onPress={() => setDetailsOpen(true)} style={({ pressed }) => [styles.copy, { opacity: pressed ? 0.7 : 1 }]}>
        <View style={styles.titleLine}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.down.circle', android: 'south_west', web: 'south_west' }} size={15} tintColor={palette.primary} /></View><Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{record.expense_type_name || record.description || 'Pengeluaran'}</Text></View>
        <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{[record.expense_category_name, formatExpenseDate(record.date)].filter(Boolean).join(' · ')}</Text>
        <Text numberOfLines={1} style={[styles.amount, { color: palette.primary }]}>{formatExpenseCurrency(record.amount)}</Text>
      </Pressable>
      {onDelete ? <AppActionMenuButton title="Aksi pengeluaran" subtitle="Kelola transaksi ini" accessibilityLabel="Buka aksi pengeluaran" items={[{ key: 'delete', label: 'Hapus transaksi', description: 'Perlu konfirmasi password owner', icon: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' }, danger: true, onPress: onDelete }]} /> : null}
    </View>
    <AppBottomSheet visible={detailsOpen} onClose={() => setDetailsOpen(false)} title="Detail Pengeluaran" subtitle={formatExpenseDate(record.date)} maxHeight="72%">
      <View style={styles.details}>
        <Detail label="Jenis" value={record.expense_type_name} />
        <Detail label="Kategori" value={record.expense_category_name} />
        <Detail label="Nominal" value={formatExpenseCurrency(record.amount)} highlight />
        <Detail label="No. bukti" value={record.reference_no} />
        <Detail label="Akun kas" value={record.cash_account_name} />
        <Detail label="Metode pembayaran" value={record.payment_method_name} />
        <Detail label="Dana tersedia" value={formatExpenseCurrency(record.remaining_budget)} />
        <Detail label="Keterangan" value={record.description} />
        <Detail label="Status" value={record.status} />
      </View>
    </AppBottomSheet>
  </>;
}

function Detail({ label, value, highlight = false }: { label: string; value?: string | number | null; highlight?: boolean }) {
  const { palette, tokens } = useTheme();
  return <View style={[styles.detailRow, { borderBottomColor: tokens.borderSoft }]}><Text style={[styles.meta, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: highlight ? palette.primary : tokens.foreground }]}>{value || '-'}</Text></View>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 7, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 9 }, copy: { flex: 1, minWidth: 0, gap: 3 }, titleLine: { flexDirection: 'row', alignItems: 'center', gap: 7 }, icon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, title: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '800' }, meta: { fontSize: 8, lineHeight: 12 }, amount: { fontSize: 9, fontWeight: '900' }, details: { gap: 0 }, detailRow: { gap: 3, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 9 }, detailValue: { fontSize: 10, lineHeight: 15, fontWeight: '700' } });
