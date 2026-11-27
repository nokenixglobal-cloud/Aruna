import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import type { StockInRecord } from '../types/stock-in.types';
import { formatStockInDate, formatStockInNumber, stockInReasonLabel } from '../utils/stock-in.utils';

export function StockInRecordCard({ record }: { record: StockInRecord }) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={8} style={styles.card}>
    <View style={[styles.icon, { backgroundColor: tokens.successSoft }]}><SymbolView name={{ ios: 'arrow.down.to.line', android: 'south', web: 'south' }} size={16} tintColor={palette.success} /></View>
    <View style={styles.body}>
      <Text numberOfLines={1} style={[styles.title, { color: tokens.foreground }]}>{record.productName}</Text>
      {!!record.variantName && <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{record.variantName}</Text>}
      <Text numberOfLines={1} style={[styles.meta, { color: tokens.textSoft }]}>{[record.warehouseName || 'Gudang', stockInReasonLabel(record.reason)].join(' · ')}</Text>
      <Text numberOfLines={1} style={[styles.meta, { color: tokens.textMuted }]}>{formatStockInDate(record.movementDate, true)}{record.reference ? ` · ${record.reference}` : ''}</Text>
    </View>
    <View style={styles.quantity}>
      <Text style={[styles.qty, { color: palette.success }]}>+{formatStockInNumber(record.quantity)}</Text>
      <Text style={[styles.meta, { color: tokens.textSoft }]}>masuk</Text>
    </View>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { flexDirection: 'row', alignItems: 'center', gap: 9 }, icon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, body: { flex: 1, minWidth: 0, gap: 3 }, title: { fontSize: 10, fontWeight: '800' }, meta: { fontSize: 8, lineHeight: 11 }, quantity: { minWidth: 42, alignItems: 'flex-end', gap: 1 }, qty: { fontSize: 11, fontWeight: '900' } });
