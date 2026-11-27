import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { StockInLine } from '../types/stock-in.types';
import { formatStockInCurrency, formatStockInNumber } from '../utils/stock-in.utils';

type Props = { line: StockInLine; index: number; onQuantityChange: (value: string) => void; onCostChange: (value: string) => void; onRemove: () => void; disabled?: boolean };

export function StockInLineCard({ line, index, onQuantityChange, onCostChange, onRemove, disabled = false }: Props) {
  const { palette, tokens } = useTheme();
  const total = (Number(line.quantity) || 0) * (Number(line.costPerUnit) || 0);
  const quantityInvalid = !Number.isFinite(Number(line.quantity)) || Number(line.quantity) <= 0;
  return <AppCard padding={10} radius={8} style={styles.card}>
    <View style={styles.topRow}>
      <View style={[styles.index, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.indexText, { color: palette.primary }]}>{String(index + 1).padStart(2, '0')}</Text></View>
      <View style={styles.productCopy}>
        <Text numberOfLines={2} style={[styles.productName, { color: tokens.foreground }]}>{line.product.name}{line.product.variantName ? ` · ${line.product.variantName}` : ''}</Text>
        <Text numberOfLines={1} style={[styles.productMeta, { color: tokens.textSoft }]}>{line.product.unitName}{line.product.barcode ? ` · ${line.product.barcode}` : ''}</Text>
      </View>
      <AppButton size="small" variant="ghost" accessibilityLabel={`Hapus ${line.product.name}`} disabled={disabled} onPress={onRemove} style={styles.removeButton}>
        <View style={styles.removeLabel}><SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={14} tintColor={palette.danger} /><Text style={[styles.removeText, { color: palette.danger }]}>Hapus</Text></View>
      </AppButton>
    </View>
    <View style={styles.inputsRow}>
      <View style={styles.inputColumn}><AppTextInput label={`Quantity (${line.product.unitSymbol || line.product.unitName})`} required value={line.quantity} onChangeText={onQuantityChange} keyboardType="decimal-pad" error={quantityInvalid ? 'Isi quantity lebih dari 0.' : undefined} editable={!disabled} /></View>
      <View style={styles.inputColumn}><AppTextInput label="Modal per unit" required value={line.costPerUnit} onChangeText={onCostChange} keyboardType="number-pad" leading={<Text style={[styles.currency, { color: tokens.textSoft }]}>Rp</Text>} editable={!disabled} /></View>
    </View>
    <View style={[styles.totalRow, { borderTopColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
      <View><Text style={[styles.totalLabel, { color: tokens.textSoft }]}>Total item</Text><Text style={[styles.totalHint, { color: tokens.textMuted }]}>{formatStockInNumber(Number(line.quantity) || 0)} × {formatStockInCurrency(Number(line.costPerUnit) || 0)}</Text></View>
      <Text style={[styles.total, { color: tokens.foreground }]}>{formatStockInCurrency(total)}</Text>
    </View>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 10 }, topRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, index: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, indexText: { fontSize: 9, fontWeight: '900' }, productCopy: { flex: 1, minWidth: 0, gap: 2 }, productName: { fontSize: 10, lineHeight: 14, fontWeight: '800' }, productMeta: { fontSize: 8, lineHeight: 11 }, removeButton: { minWidth: 0, paddingHorizontal: 5, paddingVertical: 4 }, removeLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 }, removeText: { fontSize: 8, fontWeight: '800' }, inputsRow: { flexDirection: 'row', gap: 8 }, inputColumn: { flex: 1, minWidth: 0 }, currency: { fontSize: 9, fontWeight: '700' }, totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderRadius: 7, paddingHorizontal: 9, paddingVertical: 7 }, totalLabel: { fontSize: 8, fontWeight: '800' }, totalHint: { marginTop: 2, fontSize: 7 }, total: { fontSize: 11, fontWeight: '900' } });
