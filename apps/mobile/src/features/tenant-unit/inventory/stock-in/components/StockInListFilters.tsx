import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useTheme } from '@/theme';
import type { StockInRange, StockInReason, StockInWarehouse } from '../types/stock-in.types';
import { STOCK_IN_REASON_OPTIONS } from '../utils/stock-in.utils';

type Props = { search: string; onSearchChange: (value: string) => void; range: StockInRange; onRangeChange: (value: StockInRange) => void; warehouseId: string; onWarehouseChange: (value: string) => void; reason: StockInReason | ''; onReasonChange: (value: StockInReason | '') => void; warehouses: StockInWarehouse[]; loadingWarehouses: boolean; onReset: () => void };

export function StockInListFilters({ search, onSearchChange, range, onRangeChange, warehouseId, onWarehouseChange, reason, onReasonChange, warehouses, loadingWarehouses, onReset }: Props) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={10} radius={8} style={styles.card}>
    <View style={styles.searchHeading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={14} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Cari & Filter</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Persempit riwayat berdasarkan periode, gudang, atau sumber.</Text></View></View>
    <AppTextInput value={search} onChangeText={onSearchChange} placeholder="Cari referensi, produk, atau barcode…" returnKeyType="search" autoCapitalize="none" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={14} tintColor={tokens.textSoft} />} trailing={search ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => onSearchChange('')} hitSlop={8}><Text style={[styles.clearText, { color: tokens.textSoft }]}>×</Text></Pressable> : undefined} />
    <AppFilterTabs accessibilityLabel="Periode Stock In" options={[{ value: '7d', label: '7 hari' }, { value: '30d', label: '30 hari' }, { value: '90d', label: '90 hari' }]} value={range} onValueChange={onRangeChange} />
    <AppSearchableSelect label="Gudang" options={[{ value: '', label: 'Semua gudang' }, ...warehouses.map((warehouse) => ({ value: warehouse.id, label: warehouse.name }))]} value={warehouseId} onValueChange={onWarehouseChange} placeholder={loadingWarehouses ? 'Memuat gudang…' : 'Semua gudang'} searchPlaceholder="Cari gudang…" disabled={loadingWarehouses} />
    <AppSearchableSelect label="Sumber" options={[{ value: '', label: 'Semua sumber' }, ...STOCK_IN_REASON_OPTIONS]} value={reason} onValueChange={(value) => onReasonChange(value as StockInReason | '')} placeholder="Semua sumber" />
    <AppButton title="Reset filter" size="small" variant="outline" onPress={onReset} style={styles.resetButton}>
      <View style={styles.resetLabel}><SymbolView name={{ ios: 'arrow.counterclockwise', android: 'refresh', web: 'refresh' }} size={13} tintColor={palette.primary} /><Text style={[styles.resetText, { color: palette.primary }]}>Reset filter</Text></View>
    </AppButton>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 11 }, searchHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 }, icon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, clearText: { fontSize: 20, lineHeight: 21 }, resetButton: { alignSelf: 'flex-start' }, resetLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 }, resetText: { fontSize: 9, fontWeight: '800' } });
