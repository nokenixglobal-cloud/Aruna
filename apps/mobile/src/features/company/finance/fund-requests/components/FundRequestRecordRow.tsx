import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppActionMenuButton } from '@/components/ui/buttons/AppActionMenuButton';
import { useTheme } from '@/theme';
import type { FundRequest } from '../types/fund-request.types';
import { formatFundRequestCurrency, formatFundRequestDate } from '../utils/fund-request.utils';
import { FundRequestStatusBadge } from './FundRequestStatusBadge';

export function FundRequestRecordRow({ request }: { request: FundRequest }) {
  const { palette, tokens } = useTheme();
  const title = request.request_number || `Pengajuan #${request.id.slice(0, 8)}`;
  const detail = () => router.push(`/dashboard/company/keuangan/permintaan-dana/${encodeURIComponent(request.id)}` as any);
  return <View style={[styles.row, { borderBottomColor: tokens.borderSoft }]}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Buka detail ${title}`} onPress={detail} style={({ pressed }) => [styles.copy, { opacity: pressed ? 0.75 : 1 }]}>
      <View style={styles.top}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' }} size={15} tintColor={palette.primary} /></View><View style={styles.titleCopy}><Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{title}</Text><Text numberOfLines={1} style={[styles.type, { color: tokens.textSoft }]}>{request.expense_type_name || request.description || 'Permintaan dana'}</Text></View></View>
      <View style={styles.metaRow}><FundRequestStatusBadge status={request.status} /><Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{[request.expense_category_name, request.receiver_name].filter(Boolean).join(' · ') || `Dibuat ${formatFundRequestDate(request.created_at)}`}</Text></View>
      <View style={styles.amountRow}><Text style={[styles.amount, { color: palette.primary }]}>{formatFundRequestCurrency(request.amount)}</Text><Text style={[styles.meta, { color: tokens.textSoft }]}>{formatFundRequestDate(request.needed_date)}</Text></View>
    </Pressable>
    <AppActionMenuButton title="Permintaan Dana" subtitle={title} accessibilityLabel="Buka aksi permintaan dana" items={[{ key: 'detail', label: 'Lihat detail', description: 'Informasi dan riwayat permintaan', icon: { ios: 'eye', android: 'visibility', web: 'visibility' }, onPress: detail }]} />
  </View>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 7, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 9 }, copy: { flex: 1, minWidth: 0, gap: 6 }, top: { flexDirection: 'row', alignItems: 'center', gap: 7 }, icon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, titleCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, type: { fontSize: 8 }, metaRow: { flexDirection: 'row', alignItems: 'center', gap: 7 }, meta: { flex: 1, minWidth: 0, fontSize: 8 }, amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, amount: { fontSize: 10, fontWeight: '900' } });
