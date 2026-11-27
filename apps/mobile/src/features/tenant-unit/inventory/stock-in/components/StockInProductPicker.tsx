import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { useTheme } from '@/theme';
import type { StockInProduct, StockInWarehouse } from '../types/stock-in.types';
import { formatStockInCurrency } from '../utils/stock-in.utils';

type Props = { warehouses: StockInWarehouse[]; warehouseId: string; onWarehouseChange: (value: string) => void; products: StockInProduct[]; selectedProduct: StockInProduct | null; onProductChange: (product: StockInProduct | null) => void; loadingWarehouses: boolean; loadingProducts: boolean; onAdd: () => void; disabled?: boolean };

export function StockInProductPicker({ warehouses, warehouseId, onWarehouseChange, products, selectedProduct, onProductChange, loadingWarehouses, loadingProducts, onAdd, disabled = false }: Props) {
  const { palette, tokens } = useTheme();
  return <AppCard padding={11} radius={8} style={styles.card}>
    <View style={styles.heading}>
      <View style={[styles.headingIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={15} tintColor={palette.primary} /></View>
      <View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Produk yang Diterima</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pilih gudang lalu cari produk atau varian.</Text></View>
    </View>
    <AppSearchableSelect label="Gudang" required options={warehouses.map((warehouse) => ({ value: warehouse.id, label: warehouse.name }))} value={warehouseId} onValueChange={onWarehouseChange} placeholder={loadingWarehouses ? 'Memuat gudang…' : 'Pilih gudang'} searchPlaceholder="Cari gudang…" emptyMessage="Gudang tidak ditemukan." disabled={disabled || loadingWarehouses} />
    <AppSearchableSelect label="Produk / varian" required options={products.map((product) => ({ value: product.id, label: product.variantName ? `${product.name} · ${product.variantName}` : product.name, description: [product.sku ? `SKU ${product.sku}` : '', product.barcode ? `Barcode ${product.barcode}` : '', `Satuan dasar ${product.unitName}`, `Modal ${formatStockInCurrency(product.costPerUnit)}`].filter(Boolean).join(' · ') }))} value={selectedProduct?.id ?? ''} onValueChange={(value) => onProductChange(products.find((product) => product.id === value) ?? null)} placeholder={!warehouseId ? 'Pilih gudang terlebih dahulu' : loadingProducts ? 'Memuat produk…' : 'Pilih produk'} searchPlaceholder="Cari nama, SKU, atau barcode…" emptyMessage={loadingProducts ? 'Memuat produk…' : 'Produk tidak tersedia untuk gudang ini.'} helperText={warehouseId && !loadingProducts && products.length === 0 ? 'Pastikan produk memiliki satuan dasar.' : undefined} disabled={disabled || !warehouseId || loadingProducts} />
    {selectedProduct && <View style={[styles.productDetail, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
      <View style={styles.detailHeading}><Text style={[styles.detailTitle, { color: tokens.foreground }]}>{selectedProduct.variantName ? `${selectedProduct.name} · ${selectedProduct.variantName}` : selectedProduct.name}</Text><Text style={[styles.detailCost, { color: palette.primary }]}>{formatStockInCurrency(selectedProduct.costPerUnit)}<Text style={[styles.detailUnit, { color: tokens.textSoft }]}> / {selectedProduct.unitSymbol || selectedProduct.unitName}</Text></Text></View>
      <Text style={[styles.detailMeta, { color: tokens.textSoft }]}>Satuan dasar: {selectedProduct.unitName}{selectedProduct.barcode ? ` · Barcode: ${selectedProduct.barcode}` : ''}</Text>
    </View>}
    <AppButton size="small" fullWidth disabled={!selectedProduct || !warehouseId || disabled} onPress={onAdd}>
      <View style={styles.addLabel}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.addText, { color: palette.primaryForeground }]}>Tambahkan Item</Text></View>
    </AppButton>
  </AppCard>;
}

const styles = StyleSheet.create({ card: { gap: 13 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 8 }, headingIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, headingCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 11, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, productDetail: { gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 9 }, detailHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, detailTitle: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '800' }, detailCost: { fontSize: 10, fontWeight: '900' }, detailUnit: { fontSize: 8, fontWeight: '600' }, detailMeta: { fontSize: 8, lineHeight: 12 }, addLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }, addText: { fontSize: 11, fontWeight: '800' } });
