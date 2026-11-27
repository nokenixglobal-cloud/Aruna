import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFormActions } from '@/components/ui/buttons/AppFormActions';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { InventoryPageShell } from '../../components/InventoryPageShell';
import { StockInLineCard } from '../components/StockInLineCard';
import { StockInProductPicker } from '../components/StockInProductPicker';
import { StockInTransactionFields } from '../components/StockInTransactionFields';
import { useStockInCreate } from '../hooks/useStockInCreate';
import type { StockInLine, StockInMode, StockInProduct, StockInReason } from '../types/stock-in.types';
import { formatStockInCurrency, formatStockInNumber } from '../utils/stock-in.utils';

type Props = { contextUuid: string; contextName: string; mode: StockInMode };

export function StockInCreateScreen({ contextUuid, contextName, mode }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useStockInCreate(token, mode, contextUuid);
  const [selectedProduct, setSelectedProduct] = useState<StockInProduct | null>(null);
  const [items, setItems] = useState<StockInLine[]>([]);
  const [reason, setReason] = useState<StockInReason>('PURCHASE');
  const [movementDate, setMovementDate] = useState('');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const availableProducts = useMemo(() => data.products.filter((product) => !items.some((line) => line.product.productId === product.productId && (line.product.variantId ?? null) === (product.variantId ?? null))), [data.products, items]);
  const totalQuantity = useMemo(() => items.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0), [items]);
  const totalCost = useMemo(() => items.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.costPerUnit) || 0), 0), [items]);
  const validItems = items.length > 0 && items.every((line) => Number(line.quantity) > 0 && Number.isFinite(Number(line.quantity)) && Number(line.costPerUnit) >= 0 && Number.isFinite(Number(line.costPerUnit)));

  const changeWarehouse = (nextWarehouseId: string) => {
    const apply = () => { data.setWarehouseId(nextWarehouseId); setSelectedProduct(null); setItems([]); setError(''); };
    if (items.length > 0 && nextWarehouseId !== data.warehouseId) {
      Alert.alert('Ganti gudang?', 'Item yang sudah ditambahkan akan dihapus agar seluruh penerimaan tercatat pada satu gudang.', [
        { text: 'Batal', style: 'cancel' },
        { text: 'Ganti gudang', style: 'destructive', onPress: apply },
      ]);
      return;
    }
    apply();
  };

  const addItem = () => {
    if (!selectedProduct || !data.warehouseId) return;
    const line: StockInLine = { id: `${selectedProduct.productId}:${selectedProduct.variantId ?? 'base'}:${Date.now()}`, product: selectedProduct, quantity: '1', costPerUnit: String(selectedProduct.costPerUnit || 0) };
    setItems((current) => [...current, line]);
    setSelectedProduct(null);
    setError('');
  };

  const updateLine = (id: string, field: 'quantity' | 'costPerUnit', value: string) => {
    const normalized = field === 'quantity'
      ? value.replace(/[^\d.,]/g, '').replace(',', '.').replace(/(\..*)\./g, '$1')
      : value.replace(/\D/g, '');
    setItems((current) => current.map((line) => line.id === id ? { ...line, [field]: normalized } : line));
    setError('');
  };

  const save = async () => {
    if (!data.warehouseId) { setError('Pilih gudang terlebih dahulu.'); return; }
    if (items.length === 0) { setError('Tambahkan minimal satu produk.'); return; }
    if (!validItems) { setError('Periksa quantity dan harga modal setiap item.'); return; }
    setError('');
    try {
      await data.save({
        warehouse_id: data.warehouseId,
        reason,
        movement_date: movementDate || undefined,
        reference_number: reference.trim() || undefined,
        note: note.trim() || undefined,
        items: items.map((line) => ({
          product_id: line.product.productId,
          variant_id: line.product.variantId ?? null,
          warehouse_id: data.warehouseId,
          quantity: Number(line.quantity),
          unit_id: line.product.unitId ?? null,
          cost_per_unit: Number(line.costPerUnit),
        })),
      });
      Alert.alert('Stock In tersimpan', `${items.length} item berhasil dicatat ke inventory.`, [{ text: 'Selesai', onPress: () => router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/inventory/stock-in` as any) }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Stock In gagal disimpan.');
    }
  };

  return <InventoryPageShell contextUuid={contextUuid} contextName={contextName} title="Buat Stock In" subtitle="Catat penerimaan barang ke gudang." back>
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.metrics}>
          <SummaryMetricCard label="Total item" hint={`${formatStockInNumber(totalQuantity)} unit diterima`} value={items.length} icon="shippingbox" accentColor={palette.primary} />
          <SummaryMetricCard label="Total modal" hint="Harga modal × quantity" value={totalCost} icon="wallet" accentColor={palette.success} currency compactCurrency />
        </View>

        <StockInProductPicker warehouses={data.warehouses} warehouseId={data.warehouseId} onWarehouseChange={changeWarehouse} products={availableProducts} selectedProduct={selectedProduct} onProductChange={setSelectedProduct} loadingWarehouses={data.loadingWarehouses} loadingProducts={data.loadingProducts} onAdd={addItem} disabled={data.saving} />

        <AppCard padding={11} radius={8} style={styles.itemsCard}>
          <View style={styles.listHeading}>
            <View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'receipt_long', web: 'receipt_long' }} size={15} tintColor={palette.primary} /></View>
            <View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar item</Text><Text style={[styles.listCaption, { color: tokens.textSoft }]}>{items.length ? `${items.length} item · ${formatStockInNumber(totalQuantity)} unit` : 'Item penerimaan yang akan disimpan.'}</Text></View>
            <Text style={[styles.totalPill, { color: palette.primary, backgroundColor: tokens.primarySoft }]}>{items.length}</Text>
          </View>
          {items.length > 0
            ? <View style={styles.lineList}>{items.map((line, index) => <StockInLineCard key={line.id} line={line} index={index} disabled={data.saving} onQuantityChange={(value) => updateLine(line.id, 'quantity', value)} onCostChange={(value) => updateLine(line.id, 'costPerUnit', value)} onRemove={() => setItems((current) => current.filter((entry) => entry.id !== line.id))} />)}</View>
            : <View style={[styles.emptyItems, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}><View style={[styles.emptyIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={17} tintColor={palette.primary} /></View><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>Belum ada item</Text><Text style={[styles.emptyCaption, { color: tokens.textSoft }]}>Pilih produk di atas, lalu tambahkan ke transaksi.</Text></View>}
          <View style={[styles.totalRow, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.totalLabel, { color: tokens.textSoft }]}>Estimasi total modal</Text><Text style={[styles.totalValue, { color: tokens.foreground }]}>{formatStockInCurrency(totalCost)}</Text></View>
        </AppCard>

        <StockInTransactionFields reason={reason} onReasonChange={setReason} movementDate={movementDate} onDateChange={setMovementDate} reference={reference} onReferenceChange={setReference} note={note} onNoteChange={setNote} disabled={data.saving} />
        {!!(error || data.error) && <AppCard padding={10} radius={8} tone="soft" style={[styles.errorCard, { borderColor: tokens.dangerSoft }]}><Text accessibilityRole="alert" style={[styles.errorText, { color: palette.danger }]}>{error || data.error}</Text></AppCard>}
        <AppCard padding={10} radius={8} tone="soft" style={styles.infoCard}>
          <View style={[styles.infoIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' }} size={15} tintColor={palette.primary} /></View>
          <View style={styles.infoCopy}><Text style={[styles.infoTitle, { color: tokens.foreground }]}>Sebelum menyimpan</Text><Text style={[styles.infoCaption, { color: tokens.textSoft }]}>Pastikan gudang, satuan dasar, quantity, dan modal per unit sudah benar. Stok akan diperbarui setelah transaksi tersimpan.</Text></View>
        </AppCard>
      </ScrollView>

      <AppStickyActionCard style={styles.sticky}>
        <View style={styles.stickyCopy}><Text style={[styles.stickyTotal, { color: tokens.foreground }]}>{formatStockInCurrency(totalCost)}</Text><Text style={[styles.stickyHint, { color: tokens.textSoft }]}>{items.length} item · {formatStockInNumber(totalQuantity)} unit</Text></View>
        <AppFormActions onCancel={() => router.back()} onSubmit={() => void save()} submitDisabled={!validItems || !data.warehouseId || data.loadingWarehouses} submitting={data.saving} style={styles.stockActions} />
      </AppStickyActionCard>
    </View>
  </InventoryPageShell>;
}

const styles = StyleSheet.create({ page: { flex: 1 }, content: { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 12, gap: 9 }, metrics: { flexDirection: 'row', gap: 7 }, itemsCard: { gap: 10 }, listHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 }, listIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 11, fontWeight: '900' }, listCaption: { fontSize: 8, lineHeight: 11 }, totalPill: { minWidth: 24, overflow: 'hidden', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 4, textAlign: 'center', fontSize: 9, fontWeight: '900' }, lineList: { gap: 8 }, emptyItems: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderStyle: 'dashed', borderRadius: 8, padding: 12 }, emptyIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9, marginBottom: 1 }, emptyTitle: { fontSize: 10, fontWeight: '800' }, emptyCaption: { fontSize: 8, textAlign: 'center' }, totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 9 }, totalLabel: { fontSize: 8, fontWeight: '700' }, totalValue: { fontSize: 11, fontWeight: '900' }, errorCard: { borderWidth: StyleSheet.hairlineWidth }, errorText: { fontSize: 9, lineHeight: 13 }, infoCard: { flexDirection: 'row', gap: 8 }, infoIcon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, infoCopy: { flex: 1, gap: 2 }, infoTitle: { fontSize: 9, fontWeight: '800' }, infoCaption: { fontSize: 8, lineHeight: 12 }, sticky: { gap: 7, paddingHorizontal: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 1 }, stickyTotal: { fontSize: 10, fontWeight: '900' }, stickyHint: { fontSize: 7, lineHeight: 10 }, stockActions: { flex: 1 } });
