//==========================================================================
//apps\mobile\src\features\tenant-unit\penjualan\components\PosCartSheet.tsx
//==========================================================================
import { useEffect, useRef, useState } from 'react';
import { findNodeHandle, Image, Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import type { Customer } from '@/features/tenant-unit/customers';
import { CustomerSelectField } from '@/features/tenant-unit/customers';
import { useTheme } from '@/theme';
import { formatRupiah } from '../utils/currency';
import type { PosCashAccount, PosCartItem, PosOrder, PosTotals } from '../types/penjualan.types';

export type PosPaymentDraft = { account: PosCashAccount; payMode: 'full' | 'dp'; paid: number; total: number; remaining: number };
type Props = {
  visible: boolean; onClose: () => void; items: PosCartItem[]; totals: PosTotals; paymentItems?: PosCartItem[]; paymentTotals?: PosTotals; customers: Customer[]; selectedCustomer: Customer | null; customersLoading: boolean; customerError?: string; paymentOrder: PosOrder | null; accounts: PosCashAccount[]; creditLimit: number;
  onQty: (id: string, qty: number) => void; onUnit: (id: string, unitId: string) => void; onRemove: (id: string) => void; onSelectCustomer: (customer: Customer | null) => void; onCheckout: (draft: PosPaymentDraft) => Promise<void>; loading: boolean;
};

const numeric = (value: string) => Number(value.replace(/[^\d]/g, '') || 0);
const formatGroupedAmount = (value: string) => value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function PosCartSheet(props: Props) {
  const { palette, tokens } = useTheme();
  const paymentItems = props.paymentOrder ? props.paymentItems ?? [] : props.items;
  const paymentTotals = props.paymentOrder ? props.paymentTotals ?? props.totals : props.totals;
  const [step, setStep] = useState<'cart' | 'payment'>('cart');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [payMode, setPayMode] = useState<'full' | 'dp'>('full');
  const [dp, setDp] = useState('');
  const [cash, setCash] = useState('');
  const [cashFocused, setCashFocused] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [error, setError] = useState('');
  const paymentScrollRef = useRef<ScrollView>(null);
  const cashInputRef = useRef<TextInput>(null);
  useEffect(() => {
    if (!props.visible) return;
    setStep(props.paymentOrder ? 'payment' : 'cart');
    setSelectedAccount(null);
    setPayMode('full');
    setDp(props.paymentOrder?.dp_amount ? String(props.paymentOrder.dp_amount) : '');
    setCash('');
    setCashFocused(false);
    setError('');
  }, [props.visible, props.paymentOrder?.id]);
  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => { showSubscription.remove(); hideSubscription.remove(); };
  }, []);
  useEffect(() => {
    if (!cashFocused) return;
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      requestAnimationFrame(() => {
        const inputHandle = cashInputRef.current ? findNodeHandle(cashInputRef.current) : null;
        if (inputHandle != null) paymentScrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(inputHandle, 32, true);
      });
    });
    return () => subscription.remove();
  }, [cashFocused]);
  const account = props.accounts.find((item) => item.id === selectedAccount) ?? props.accounts[0];
  const payable = payMode === 'dp' ? Math.min(numeric(dp), paymentTotals.grandTotal) : paymentTotals.grandTotal;
  const paid = account?.account_type === 'KAS' ? numeric(cash) : payable;
  const remaining = Math.max(paymentTotals.grandTotal - payable, 0);
  const close = () => { setStep('cart'); setError(''); props.onClose(); };
  const submit = async () => {
    setError('');
    if (!account) { setError('Pilih akun pembayaran terlebih dahulu.'); return; }
    if (payMode === 'dp' && (!numeric(dp) || remaining > props.creditLimit)) { setError('Nominal DP tidak valid atau sisa tagihan melebihi limit kredit customer.'); return; }
    if (account.account_type === 'KAS' && paid < payable) { setError('Uang yang diterima belum mencukupi total pembayaran.'); return; }
    try { await props.onCheckout({ account, payMode, paid, total: paymentTotals.grandTotal, remaining }); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Checkout gagal.'); }
  };

  return (
    <AppBottomSheet
      visible={props.visible}
      onClose={close}
      closeLabel={props.paymentOrder ? 'Tutup pembayaran pesanan' : 'Tutup keranjang'}
      scrollable={false}
      maxHeight={keyboardVisible ? '100%' : '84%'}
      title={step === 'cart' ? 'Keranjang' : props.paymentOrder ? 'Pembayaran Pesanan' : 'Pembayaran'}
      subtitle={step === 'cart' ? `${props.items.length} Jenis Produk` : props.paymentOrder ? `${props.paymentOrder.order_number} · ${props.paymentOrder.customer_name || 'Customer'}` : 'Pilih akun dan selesaikan transaksi'}
      subtitleTrailing={step === 'cart' ? <View style={styles.headerTotal}><Text style={[styles.headerDivider, { color: tokens.textSoft }]}>|</Text><Text style={[styles.headerCurrency, { color: palette.primary }]}>Rp.</Text><Text style={[styles.headerAmount, { color: palette.primary }]}>{props.totals.grandTotal.toLocaleString('id-ID')}</Text></View> : undefined}
      headerContentStyle={{ marginLeft: 8 }}
      sheetStyle={{ height: keyboardVisible ? '100%' : '84%', paddingHorizontal: 8, paddingTop: 10, borderTopLeftRadius: 17, borderTopRightRadius: 17 }}
      contentContainerStyle={styles.sheetBody}
    >
        <View style={styles.keyboardContent}>
          {step === 'payment' && !props.paymentOrder && <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke keranjang" onPress={() => setStep('cart')} style={styles.backToCart}><SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={14} tintColor={palette.primary} /><Text style={[styles.backToCartText, { color: palette.primary }]}>Kembali ke keranjang</Text></Pressable>}
          {step === 'cart' ? <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <CustomerSelectField customers={props.customers} selectedCustomer={props.selectedCustomer} loading={props.customersLoading} error={props.customerError} onSelect={props.onSelectCustomer} />
            </View>
            <View style={styles.section}>
              <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Produk</Text><Text style={[styles.sectionCount, { color: tokens.textSoft }]}>{props.items.reduce((sum, item) => sum + item.qty, 0)} item</Text></View>
              {props.items.length === 0 ? <View style={[styles.empty, { borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} size={22} tintColor={tokens.textMuted} /><Text style={[styles.emptyText, { color: tokens.textSoft }]}>Pilih produk untuk mulai transaksi.</Text></View> : props.items.map((item) => <View key={item.id} style={[styles.cartRow, { borderBottomColor: tokens.borderSoft }]}>
                {item.image_url ? <Image source={{ uri: item.image_url }} style={styles.cartImage} /> : <View style={[styles.cartImage, styles.cartImagePlaceholder, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={16} tintColor={tokens.textMuted} /></View>}
                <View style={styles.cartInfo}>
                  <Text numberOfLines={2} style={[styles.cartName, { color: tokens.foreground }]}>{item.name}</Text>
                  <View style={styles.unitQtySection}>
                    <Text style={[styles.unitLabel, { color: tokens.inputLabel }]}>Satuan</Text>
                    <View style={styles.unitQtyRow}>
                      <View style={styles.unitColumn}>
                        {item.units.length > 1 ? <AppSearchableSelect placeholder="Pilih satuan" searchPlaceholder="Cari satuan…" options={item.units.map((unit) => ({ value: unit.unit_id, label: unit.name, description: `${formatRupiah(unit.price)} per ${unit.name}` }))} value={item.unit_id} containerStyle={styles.unitSelect} onValueChange={(value) => props.onUnit(item.id, value)} /> : <Text numberOfLines={1} style={[styles.cartMeta, styles.singleUnit, { color: tokens.textSoft }]}>{formatRupiah(item.unit_price)} / {item.unit_name}</Text>}
                      </View>
                      <View style={styles.quantity}><Pressable accessibilityLabel="Kurangi jumlah" onPress={() => item.qty === 1 ? props.onRemove(item.id) : props.onQty(item.id, item.qty - 1)} style={[styles.qtyButton, { borderColor: tokens.border }]}><Text style={[styles.qtyButtonText, { color: tokens.foreground }]}>−</Text></Pressable><Text style={[styles.qty, { color: tokens.foreground }]}>{item.qty}</Text><Pressable accessibilityLabel="Tambah jumlah" onPress={() => props.onQty(item.id, item.qty + 1)} disabled={item.qty >= item.stock} style={[styles.qtyButton, { borderColor: tokens.border, opacity: item.qty >= item.stock ? 0.4 : 1 }]}><Text style={[styles.qtyButtonText, { color: tokens.foreground }]}>+</Text></Pressable></View>
                    </View>
                  </View>
                  <View style={styles.lineTotal}><Text style={[styles.lineTotalCurrency, { color: palette.primary }]}>Rp.</Text><Text style={[styles.lineTotalAmount, { color: palette.primary }]}>{Number(item.unit_price * item.qty).toLocaleString('id-ID', { maximumFractionDigits: 0 })}</Text></View>
                </View>
              </View>)}
            </View>
            <View style={[styles.summary, { backgroundColor: tokens.surfaceSoft }]}>
              <SummaryLine label="Subtotal" value={props.totals.subtotal} />{props.totals.discount > 0 && <SummaryLine label="Diskon" value={-props.totals.discount} />}{props.totals.tax > 0 && <SummaryLine label="PPN" value={props.totals.tax} />}{props.totals.service > 0 && <SummaryLine label="Biaya layanan" value={props.totals.service} />}
              <View style={[styles.grandTotal, { borderTopColor: tokens.border }]}><Text style={[styles.grandLabel, { color: tokens.foreground }]}>Total pembayaran</Text><CurrencyAmount value={props.totals.grandTotal} color={palette.primary} emphasized /></View>
            </View>
            <AppButton title="Pilih Pembayaran" fullWidth disabled={props.items.length === 0} onPress={() => { setStep('payment'); setError(''); }} />
          </ScrollView> : <ScrollView ref={paymentScrollRef} style={styles.bodyScroll} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {props.paymentOrder && <View style={[styles.orderSummary, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
              <View style={styles.orderSummaryHeader}><View style={[styles.orderSummaryIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }} size={14} tintColor={palette.primary} /></View><View style={styles.headerCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Rincian pesanan</Text><Text style={[styles.suggestionMeta, { color: tokens.textSoft }]}>{props.paymentOrder.order_number}</Text></View><Text style={[styles.orderItemCount, { color: tokens.textSoft }]}>{paymentItems.reduce((sum, item) => sum + item.qty, 0)} barang</Text></View>
              {paymentItems.map((item) => <View key={item.id} style={[styles.orderSummaryRow, { borderTopColor: tokens.borderSoft }]}><Text numberOfLines={2} style={[styles.orderSummaryName, { color: tokens.foreground }]}>{item.name}</Text><Text style={[styles.orderSummaryAmount, { color: tokens.textSoft }]}>{item.qty} × {formatRupiah(item.unit_price)}</Text><Text style={[styles.orderSummaryAmount, { color: tokens.foreground }]}>{formatRupiah(item.qty * item.unit_price)}</Text></View>)}
            </View>}
            <View style={[styles.payableCard, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.payableLabel, { color: tokens.textSoft }]}>Total transaksi</Text><Text style={[styles.payable, { color: palette.primary }]}>{formatRupiah(paymentTotals.grandTotal)}</Text></View>
            <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Akun pembayaran</Text>
            {props.accounts.length ? props.accounts.map((item) => <Pressable key={item.id} onPress={() => setSelectedAccount(item.id)} style={[styles.accountRow, { backgroundColor: selectedAccount === item.id || (!selectedAccount && props.accounts[0]?.id === item.id) ? tokens.primarySoft : tokens.card, borderColor: selectedAccount === item.id ? palette.primary : tokens.border }]}><View style={[styles.accountIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: item.account_type === 'KAS' ? 'banknote' : 'building.columns', android: item.account_type === 'KAS' ? 'payments' : 'account_balance', web: item.account_type === 'KAS' ? 'payments' : 'account_balance' }} size={17} tintColor={palette.primary} /></View><View style={styles.headerCopy}><Text style={[styles.accountName, { color: tokens.foreground }]}>{item.account_name}</Text><Text style={[styles.suggestionMeta, { color: tokens.textSoft }]}>{item.account_type === 'KAS' ? 'Tunai' : item.account_type === 'BANK' ? item.account_number || 'Transfer bank' : 'E-Wallet'}</Text></View><SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={18} tintColor={selectedAccount === item.id || (!selectedAccount && props.accounts[0]?.id === item.id) ? palette.primary : tokens.border} /></Pressable>) : <Text style={[styles.emptyText, { color: tokens.textSoft }]}>Belum ada akun pembayaran aktif untuk konteks ini.</Text>}
            {props.creditLimit > 0 && <View style={styles.modeRow}>{(['full', 'dp'] as const).map((mode) => <Pressable key={mode} onPress={() => setPayMode(mode)} style={[styles.modeOption, { backgroundColor: payMode === mode ? tokens.primarySoft : tokens.surfaceSoft }]}><Text style={[styles.modeText, { color: payMode === mode ? palette.primary : tokens.textSoft }]}>{mode === 'full' ? 'Bayar lunas' : 'Bayar DP'}</Text></Pressable>)}</View>}
            {payMode === 'dp' && <TextInput value={dp} onChangeText={setDp} keyboardType="number-pad" placeholder="Nominal DP" placeholderTextColor={tokens.inputPlaceholder} style={[styles.input, { color: tokens.inputText, backgroundColor: tokens.card, borderColor: tokens.border }]} />}
            {account?.account_type === 'KAS' && <View style={styles.cashSection}><Text style={[styles.cashLabel, { color: tokens.foreground }]}>Uang diterima</Text><TextInput ref={cashInputRef} value={cash} onChangeText={(value) => setCash(formatGroupedAmount(value))} onFocus={() => setCashFocused(true)} onBlur={() => setCashFocused(false)} keyboardType="number-pad" placeholder={cashFocused ? '' : 'Masukkan nominal'} placeholderTextColor={tokens.inputPlaceholder} style={[styles.input, styles.cashInput, { color: tokens.inputText, backgroundColor: tokens.card, borderColor: tokens.border }]} /><View style={styles.changeRow}><Text style={[styles.changeLabel, { color: tokens.textSoft }]}>Kembalian</Text><CurrencyAmount value={Math.max(paid - payable, 0)} color={palette.primary} /></View></View>}
            {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
            <View style={[styles.summary, { backgroundColor: tokens.surfaceSoft }]}><SummaryLine label="Dibayar" value={payable} /><SummaryLine label="Sisa tagihan" value={remaining} /></View>
            <AppButton title={props.loading ? 'Memproses transaksi…' : 'Selesaikan Penjualan'} fullWidth loading={props.loading} disabled={!account || (account.account_type === 'KAS' && paid < payable) || (payMode === 'dp' && !numeric(dp))} onPress={() => void submit()} />
          </ScrollView>}
        </View>
    </AppBottomSheet>
  );
}

function SummaryLine({ label, value }: { label: string; value: number }) {
  const { tokens } = useTheme();
  return <View style={styles.summaryLine}><Text style={[styles.summaryLabel, { color: tokens.textSoft }]}>{label}</Text><CurrencyAmount value={value} color={tokens.foreground} /></View>;
}

function CurrencyAmount({ value, color, emphasized = false }: { value: number; color: string; emphasized?: boolean }) {
  const amount = Math.abs(Number(value) || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 });
  return <View style={emphasized ? styles.grandPrice : styles.summaryPrice}>
    <Text style={[emphasized ? styles.grandCurrency : styles.summaryCurrency, { color }]}>{value < 0 ? '-Rp.' : 'Rp.'}</Text>
    <Text style={[emphasized ? styles.grandValue : styles.summaryValue, { color }]}>{amount}</Text>
  </View>;
}

const styles = StyleSheet.create({
  sheetBody: { flex: 1, paddingTop: 0, paddingBottom: 0 }, keyboardContent: { flex: 1, minHeight: 0 }, bodyScroll: { flex: 1 }, headerTotal: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'flex-start', gap: 3, marginTop: 3 }, headerDivider: { fontSize: 9, fontWeight: '500' }, headerCurrency: { fontSize: 8, fontWeight: '700' }, headerAmount: { fontSize: 11, lineHeight: 13, fontWeight: '900' }, backToCart: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 4, paddingTop: 8 }, backToCartText: { fontSize: 10, fontWeight: '700' },
  body: { gap: 14, paddingHorizontal: 8, paddingTop: 10, paddingBottom: 24 }, section: { gap: 8 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, sectionTitle: { fontSize: 11, fontWeight: '800' }, sectionCount: { fontSize: 9 }, orderSummary: { gap: 7, padding: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10 }, orderSummaryHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 2 }, orderSummaryIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, orderItemCount: { fontSize: 8, fontWeight: '700' }, orderSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 }, orderSummaryName: { flex: 1, minWidth: 0, fontSize: 8, fontWeight: '600' }, orderSummaryAmount: { fontSize: 8, fontWeight: '700' },
  input: { minHeight: 40, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, paddingHorizontal: 10, fontSize: 11 }, cashSection: { gap: 6 }, cashLabel: { fontSize: 9, fontWeight: '700' }, cashInput: { textAlign: 'right', fontSize: 15, fontWeight: '800' }, changeRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginTop: 5 }, changeLabel: { paddingTop: 1, fontSize: 9, fontWeight: '600' }, unitQtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, unitColumn: { flex: 1, minWidth: 0 }, unitLabel: { fontSize: 8, lineHeight: 10, fontWeight: '700' }, singleUnit: { minHeight: 36, lineHeight: 12, textAlignVertical: 'center' }, unitSelect: { minHeight: 36, borderWidth: StyleSheet.hairlineWidth, borderRadius: 6, paddingHorizontal: 8 }, suggestionMeta: { fontSize: 8, marginTop: 2 },
  empty: { minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, borderStyle: 'dashed' }, emptyText: { fontSize: 9, textAlign: 'center' }, cartRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth }, cartImage: { width: 42, height: 42, borderRadius: 6 }, cartImagePlaceholder: { alignItems: 'center', justifyContent: 'center' }, cartInfo: { flex: 1, minWidth: 0, gap: 3 }, cartName: { fontSize: 10, lineHeight: 14, fontWeight: '700' }, cartMeta: { fontSize: 8 }, lineTotal: { flexDirection: 'row', alignItems: 'flex-start', gap: 3 }, lineTotalCurrency: { paddingTop: 2, fontSize: 7, fontWeight: '700' }, lineTotalAmount: { fontSize: 11, lineHeight: 13, fontWeight: '900' }, quantity: { minWidth: 84, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, qtyButton: { width: 25, height: 25, borderWidth: StyleSheet.hairlineWidth, borderRadius: 6, alignItems: 'center', justifyContent: 'center' }, qtyButtonText: { fontSize: 15, fontWeight: '600', lineHeight: 18 }, qty: { minWidth: 15, textAlign: 'center', fontSize: 10, fontWeight: '700' },
  summary: { gap: 7, padding: 10, borderRadius: 8 }, summaryLine: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, summaryLabel: { fontSize: 9 }, summaryPrice: { flexDirection: 'row', alignItems: 'flex-start', gap: 3 }, summaryCurrency: { paddingTop: 1, fontSize: 7, fontWeight: '700' }, summaryValue: { fontSize: 10, lineHeight: 12, fontWeight: '800' }, grandTotal: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 2, paddingTop: 8 }, grandLabel: { fontSize: 10, fontWeight: '800' }, grandPrice: { flexDirection: 'row', alignItems: 'flex-start', gap: 3 }, grandCurrency: { paddingTop: 2, fontSize: 8, fontWeight: '700' }, grandValue: { fontSize: 12, lineHeight: 14, fontWeight: '900' },
  payableCard: { padding: 12, borderRadius: 8, gap: 4 }, payableLabel: { fontSize: 9 }, payable: { fontSize: 20, fontWeight: '900' }, accountRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 9 }, accountIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, accountName: { fontSize: 10, fontWeight: '700' }, modeRow: { flexDirection: 'row', gap: 8 }, modeOption: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 7 }, modeText: { fontSize: 9, fontWeight: '700' }, error: { fontSize: 9, lineHeight: 14 },
});
