//======================================================================================
//apps\mobile\src\features\tenant-unit\transactions\components\TransactionRecordCard.tsx
//======================================================================================
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { Transaction } from '../types/transaction.types';
import { formatRupiah, formatTransactionDate, paymentMethodLabel, statusLabel, transactionGrandTotal, transactionRemaining } from '../utils/transaction.utils';

export function TransactionRecordCard({ transaction, onPress }: { transaction: Transaction; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const status = transaction.status ?? 'draft'; const remaining = transactionRemaining(transaction);
  const tone = status === 'completed' ? { color: palette.success, bg: tokens.successSoft } : status === 'cancelled' ? { color: palette.danger, bg: tokens.dangerSoft } : status === 'paid' ? { color: palette.primary, bg: tokens.primarySoft } : { color: palette.warning, bg: `${palette.warning}18` };
  return <Pressable accessibilityRole="button" accessibilityLabel={`Lihat transaksi ${transaction.order_number}`} onPress={onPress}>
    <AppCard padding={10} radius={7} style={styles.card}>
      <View style={styles.main}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'receipt', android: 'receipt_long', web: 'receipt_long' }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.copy}>
          <View style={styles.titleRow}><Text numberOfLines={1} style={[styles.orderNo, { color: tokens.foreground }]}>{transaction.order_number || '—'}</Text><View style={[styles.badge, { backgroundColor: tone.bg }]}><Text numberOfLines={1} style={[styles.badgeText, { color: tone.color }]}>{statusLabel(status)}</Text></View></View>
          <Text numberOfLines={1} style={[styles.customer, { color: tokens.textSoft }]}>{transaction.customer_name?.trim() || 'Customer umum'}{transaction.customer_phone ? ` · ${transaction.customer_phone}` : ''}</Text>
        </View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textMuted} />
      </View>
      <View style={[styles.metaRow, { borderTopColor: tokens.borderSoft }]}>
        <View style={styles.meta}><SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} size={12} tintColor={tokens.textMuted} /><Text numberOfLines={1} style={[styles.metaText, { color: tokens.textSoft }]}>{formatTransactionDate(transaction.created_at)}</Text></View>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.total, { color: tokens.foreground }]}>{formatRupiah(transactionGrandTotal(transaction))}</Text>
      </View>
      <View style={styles.footer}><Text numberOfLines={1} style={[styles.payment, { color: tokens.textMuted }]}>{paymentMethodLabel(transaction.payment_method)} · {transaction.items.length} item</Text><Text numberOfLines={1} style={[styles.balance, { color: remaining > 0 ? palette.warning : palette.success }]}>{remaining > 0 ? `Sisa ${formatRupiah(remaining)}` : 'Lunas'}</Text></View>
    </AppCard>
  </Pressable>;
}

const styles = StyleSheet.create({ card: { gap: 7 }, main: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, copy: { flex: 1, minWidth: 0, gap: 3 }, titleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, orderNo: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '900' }, badge: { maxWidth: 118, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 }, badgeText: { fontSize: 7, fontWeight: '800' }, customer: { fontSize: 8 }, metaRow: { minHeight: 27, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 }, meta: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 4 }, metaText: { fontSize: 8 }, total: { maxWidth: '48%', fontSize: 10, fontWeight: '900', textAlign: 'right' }, footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, payment: { flex: 1, minWidth: 0, fontSize: 8 }, balance: { maxWidth: '54%', fontSize: 8, fontWeight: '800', textAlign: 'right' } });
