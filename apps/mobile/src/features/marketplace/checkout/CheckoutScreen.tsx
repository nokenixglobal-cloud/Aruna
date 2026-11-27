//================================================================
//apps\mobile\src\features\marketplace\checkout\CheckoutScreen.tsx
//================================================================
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { useTheme } from '@/theme';
import { MarketplaceFeatureFrame } from '../MarketplaceFeatureFrame';
import { formatCheckoutMoney } from './utils/checkout.utils';
import { useCheckout } from './hooks/useCheckout';
import type { PaymentMethod, ShippingRate } from './types/checkout.types';

export function CheckoutScreen() {
  const checkout = useCheckout();
  const { palette, tokens } = useTheme();
  if (checkout.loading) return <MarketplaceFeatureFrame title="Checkout" symbol={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' } as any}><View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.helper, { color: tokens.textSoft }]}>Menyiapkan checkout…</Text></View></MarketplaceFeatureFrame>;
  if (checkout.orders.length) return <MarketplaceFeatureFrame title="Pesanan dibuat" symbol={{ ios: 'checkmark.circle', android: 'check_circle', web: 'check_circle' } as any}>
    <ScrollView contentContainerStyle={styles.content}>
      <AppCard padding={17} radius={5} style={styles.success}>
        <View style={[styles.successIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={checkout.session?.status === 'PAID' ? { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' } : { ios: 'clock', android: 'schedule', web: 'schedule' }} size={25} tintColor={palette.primary} /></View>
        <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{checkout.session?.status === 'PAID' ? 'Pembayaran berhasil' : 'Pesanan menunggu pembayaran'}</Text>
        <Text style={[styles.helper, { color: tokens.textSoft }]}>{checkout.orders.length} pesanan berhasil dibuat.</Text>
        {checkout.orders.map((order) => <View key={order.id} style={[styles.orderRow, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.orderNumber, { color: tokens.foreground }]}>{order.order_number}</Text><Text style={[styles.orderAmount, { color: palette.primary }]}>{formatCheckoutMoney(Number(order.total_amount || 0))}</Text></View>)}
        {!!checkout.warning && <Text style={[styles.helper, { color: palette.warning }]}>{checkout.warning}</Text>}
      </AppCard>
      {checkout.session ? <AppCard padding={14} radius={5}>
        <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{checkout.session.instructions.title || 'Instruksi pembayaran'}</Text>
        <Text style={[styles.helper, { color: tokens.textSoft, marginTop: 5 }]}>{checkout.session.instructions.note}</Text>
        <Text style={[styles.paymentAmount, { color: palette.primary }]}>{formatCheckoutMoney(checkout.session.amount)}</Text>
        {!!checkout.session.instructions.account_number && <View style={[styles.accountBox, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.helper, { color: tokens.textSoft }]}>Nomor rekening</Text><Text selectable style={[styles.accountNumber, { color: tokens.foreground }]}>{checkout.session.instructions.account_number}</Text>{!!checkout.session.instructions.account_name && <Text style={[styles.helper, { color: tokens.textSoft }]}>a.n. {checkout.session.instructions.account_name}</Text>}</View>}
        {!!checkout.session.instructions.qr_payload && <View style={[styles.accountBox, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.helper, { color: tokens.textSoft }]}>Kode pembayaran QR</Text><Text selectable style={[styles.qrPayload, { color: tokens.foreground }]}>{checkout.session.instructions.qr_payload}</Text></View>}
        <Text style={[styles.helper, { color: tokens.textSoft, marginTop: 8 }]}>Referensi {checkout.session.reference} · Berlaku sampai {formatDate(checkout.session.expires_at)}</Text>
        {!!checkout.paymentError && <Text style={[styles.error, { color: palette.danger }]}>{checkout.paymentError}</Text>}
        {checkout.session.status === 'PENDING' && checkout.session.instructions.simulated && <AppButton title="Simulasikan pembayaran berhasil" onPress={() => void checkout.simulatePaid()} loading={checkout.busy} fullWidth style={styles.actionButton} />}
      </AppCard> : <AppCard padding={13} radius={5}><Text style={[styles.error, { color: palette.danger }]}>{checkout.paymentError || 'Instruksi pembayaran belum tersedia.'}</Text></AppCard>}
      <AppButton title="Kembali ke marketplace" onPress={() => router.replace('/products')} fullWidth />
    </ScrollView>
  </MarketplaceFeatureFrame>;
  if (!checkout.items.length) return <MarketplaceFeatureFrame title="Checkout" symbol={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' } as any}><View style={styles.empty}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Belum ada item untuk checkout</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>Kembali ke keranjang dan pilih produk yang ingin dipesan.</Text><AppButton title="Kembali ke keranjang" onPress={() => router.push('/cart')} style={styles.actionButton} /></View></MarketplaceFeatureFrame>;

  const activeMethod = checkout.methods.find((method) => method.id === checkout.paymentMethodId);
  const requiresBank = isBankMethod(activeMethod);
  return (
    <MarketplaceFeatureFrame title="Checkout" symbol={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' } as any}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!!checkout.error && <AppCard padding={10} radius={5}><Text style={[styles.error, { color: palette.danger }]}>{checkout.error}</Text></AppCard>}

        <AppCard padding={12} radius={5} style={styles.section}>
          <SectionTitle title="Informasi penerima" symbol={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} />
          {checkout.addresses.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.addressChoices}>{checkout.addresses.map((address) => <Pressable key={address.id} accessibilityRole="button" accessibilityState={{ selected: address.id === checkout.selectedAddressId }} onPress={() => checkout.selectAddress(address.id)} style={[styles.addressChip, { borderColor: address.id === checkout.selectedAddressId ? palette.primary : tokens.border, backgroundColor: address.id === checkout.selectedAddressId ? tokens.primarySoft : tokens.card }]}><Text numberOfLines={1} style={[styles.addressLabel, { color: address.id === checkout.selectedAddressId ? palette.primary : tokens.foreground }]}>{address.label || address.city || 'Alamat tersimpan'}</Text></Pressable>)}</ScrollView>}
          <AppTextInput label="Nama penerima" value={checkout.form.name} onChangeText={(name) => checkout.setForm((current) => ({ ...current, name }))} density="compact" />
          <AppTextInput label="Nomor telepon" value={checkout.form.phone} onChangeText={(phone) => checkout.setForm((current) => ({ ...current, phone }))} keyboardType="phone-pad" density="compact" />
          <AppTextInput label="Email" value={checkout.form.email} onChangeText={(email) => checkout.setForm((current) => ({ ...current, email }))} keyboardType="email-address" autoCapitalize="none" density="compact" />
          <AppTextArea label="Alamat pengiriman" value={checkout.form.address} onChangeText={(address) => checkout.setForm((current) => ({ ...current, address }))} minHeight={72} />
          <AppTextInput label="Kode pos" value={checkout.postalCode} onChangeText={checkout.setPostalCode} keyboardType="number-pad" maxLength={5} density="compact" />
          <AppTextArea label="Catatan untuk penjual (opsional)" value={checkout.form.notes} onChangeText={(notes) => checkout.setForm((current) => ({ ...current, notes }))} minHeight={58} />
        </AppCard>

        <AppCard padding={12} radius={5} style={styles.section}>
          <SectionTitle title="Pengiriman" symbol={{ ios: 'shippingbox', android: 'local_shipping', web: 'local_shipping' }} />
          <Text style={[styles.helper, { color: tokens.textSoft }]}>Tarif termurah dipilih otomatis jika tersedia.</Text>
          {checkout.stores.map((store) => {
            const state = checkout.shipping[store.cart_id];
            return <View key={store.cart_id} style={[styles.storeBlock, { borderColor: tokens.border }]}>
              <Text style={[styles.storeName, { color: tokens.foreground }]}>{store.name}</Text>
              {state?.loading ? <View style={styles.inline}><ActivityIndicator size="small" color={palette.primary} /><Text style={[styles.helper, { color: tokens.textSoft }]}>Mencari ongkir…</Text></View> : state?.services.length ? state.services.map((rate, index) => <RateOption key={`${rate.courier_code}-${rate.courier_service_code}-${index}`} rate={rate} selected={state.selectedRate?.courier_code === rate.courier_code && state.selectedRate?.courier_service_code === rate.courier_service_code} onPress={() => checkout.selectRate(store.cart_id, rate)} />) : <Text style={[styles.helper, { color: tokens.textSoft }]}>{state?.message || 'Tarif akan dikonfirmasi penjual.'}</Text>}
            </View>;
          })}
        </AppCard>

        <AppCard padding={12} radius={5} style={styles.section}>
          <SectionTitle title="Metode pembayaran" symbol={{ ios: 'creditcard', android: 'credit_card', web: 'credit_card' }} />
          {!checkout.methods.length ? <Text style={[styles.helper, { color: tokens.textSoft }]}>Belum ada metode pembayaran aktif.</Text> : checkout.methods.map((method) => <PaymentOption key={method.id} method={method} selected={method.id === checkout.paymentMethodId} onPress={() => checkout.selectPayment(method)} />)}
          {requiresBank && checkout.banks.map((account) => <Pressable key={account.id} accessibilityRole="radio" accessibilityState={{ checked: account.id === checkout.bankAccountId }} onPress={() => checkout.setBankAccountId(account.id)} style={[styles.bankOption, { borderColor: account.id === checkout.bankAccountId ? palette.primary : tokens.border }]}><SymbolView name={{ ios: 'building.columns', android: 'account_balance', web: 'account_balance' }} size={18} tintColor={palette.primary} /><View style={styles.bankCopy}><Text style={[styles.storeName, { color: tokens.foreground }]}>{account.bank_name || account.account_name}</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>{account.account_holder_name || account.account_name} · {account.account_number || 'Nomor rekening'}</Text></View>{account.id === checkout.bankAccountId && <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={17} tintColor={palette.primary} />}</Pressable>)}
          <Text style={[styles.helper, { color: tokens.textSoft }]}>Pembayaran mengikuti metode yang aktif di System.</Text>
        </AppCard>

        <AppCard padding={12} radius={5} style={styles.section}>
          <SectionTitle title="Ringkasan pesanan" symbol={{ ios: 'list.bullet', android: 'receipt_long', web: 'receipt_long' }} />
          {checkout.stores.map((store) => <View key={store.cart_id} style={styles.summaryStore}><Text style={[styles.storeName, { color: tokens.foreground }]}>{store.name}</Text>{store.items.map((item) => <View key={item.groupKey} style={styles.itemRow}><Text numberOfLines={2} style={[styles.itemName, { color: tokens.textSoft }]}>{item.product_name || 'Produk'} × {item.qty}</Text><Text style={[styles.itemPrice, { color: tokens.foreground }]}>{formatCheckoutMoney(Number(item.subtotal || 0))}</Text></View>)}</View>)}
          <PriceRow label="Subtotal" value={checkout.subtotal} /><PriceRow label="Ongkos kirim" value={checkout.shippingTotal} /><PriceRow label="Biaya marketplace" value={checkout.feeTotal} /><View style={[styles.grandTotal, { borderTopColor: tokens.border }]}><Text style={[styles.storeName, { color: tokens.foreground }]}>Total</Text><Text style={[styles.grandAmount, { color: palette.primary }]}>{formatCheckoutMoney(checkout.subtotal + checkout.shippingTotal)}</Text></View>
        </AppCard>
        <AppButton title={`Buat ${checkout.stores.length > 1 ? `${checkout.stores.length} pesanan` : 'pesanan'}`} onPress={() => void checkout.submit()} loading={checkout.submitting} fullWidth style={styles.actionButton} />
        <Text style={[styles.helper, { color: tokens.textSoft, textAlign: 'center' }]}>Pesanan dibuat dengan status menunggu pembayaran.</Text>
      </ScrollView>
    </MarketplaceFeatureFrame>
  );
}

function SectionTitle({ title, symbol }: { title: string; symbol: string | { ios?: any; android?: any; web?: any } }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.sectionHeader}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={symbol as any} size={17} tintColor={palette.primary} /></View><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text></View>;
}
function RateOption({ rate, selected, onPress }: { rate: ShippingRate; selected: boolean; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  const title = `${rate.courier_name || rate.courier_code || 'Kurir'} · ${rate.courier_service_name || rate.courier_service_code || 'Reguler'}`;
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected, disabled: rate.available === false }} disabled={rate.available === false} onPress={onPress} style={[styles.rateOption, { borderColor: selected ? palette.primary : tokens.border, backgroundColor: selected ? tokens.primarySoft : tokens.card, opacity: rate.available === false ? 0.5 : 1 }]}><View style={styles.rateCopy}><Text numberOfLines={1} style={[styles.storeName, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>{rate.duration || rate.description || 'Estimasi sesuai layanan kurir'}</Text></View><Text style={[styles.ratePrice, { color: palette.primary }]}>{rate.available === false ? '—' : formatCheckoutMoney(Number(rate.price || 0))}</Text></Pressable>;
}
function PaymentOption({ method, selected, onPress }: { method: PaymentMethod; selected: boolean; onPress: () => void }) {
  const { palette, tokens } = useTheme();
  return <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={onPress} style={[styles.paymentOption, { borderColor: selected ? palette.primary : tokens.border, backgroundColor: selected ? tokens.primarySoft : tokens.card }]}><SymbolView name={/QRIS|\bQR\b/i.test(`${method.type} ${method.code} ${method.name}`) ? { ios: 'qrcode', android: 'qr_code_2', web: 'qr_code_2' } : { ios: 'creditcard', android: 'credit_card', web: 'credit_card' }} size={19} tintColor={palette.primary} /><View style={styles.bankCopy}><Text style={[styles.storeName, { color: tokens.foreground }]}>{method.name}</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>{method.description || method.type}</Text></View>{selected && <SymbolView name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }} size={17} tintColor={palette.primary} />}</Pressable>;
}
function PriceRow({ label, value }: { label: string; value: number }) { const { tokens } = useTheme(); return <View style={styles.priceRow}><Text style={[styles.helper, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.itemPrice, { color: tokens.foreground }]}>{formatCheckoutMoney(value)}</Text></View>; }
function isBankMethod(method?: PaymentMethod) { return Boolean(method && !/QRIS|\bQR\b/i.test(`${method.type} ${method.code} ${method.name}`) && /BANK|TRANSFER|VIRTUAL.?ACCOUNT|\bVA\b/i.test(`${method.type} ${method.code} ${method.name}`)); }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString('id-ID'); }

const styles = StyleSheet.create({
  content: { padding: 11, paddingBottom: 20, gap: 10 }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 }, empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 20 },
  section: { gap: 10 }, sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 9 }, sectionIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, sectionTitle: { fontSize: 14, fontWeight: '800' }, helper: { fontSize: 10, lineHeight: 15 },
  addressChoices: { gap: 7 }, addressChip: { maxWidth: 160, minHeight: 32, justifyContent: 'center', borderWidth: 1, borderRadius: 9, paddingHorizontal: 10 }, addressLabel: { fontSize: 10, fontWeight: '700' },
  storeBlock: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, padding: 9, gap: 7 }, storeName: { fontSize: 11, fontWeight: '700' }, inline: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rateOption: { minHeight: 47, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderWidth: 1, borderRadius: 9, paddingHorizontal: 9, paddingVertical: 7 }, rateCopy: { flex: 1, minWidth: 0, gap: 2 }, ratePrice: { fontSize: 11, fontWeight: '800' },
  paymentOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 9, padding: 9 }, bankOption: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 9, padding: 9 }, bankCopy: { flex: 1, minWidth: 0, gap: 2 },
  summaryStore: { gap: 6, paddingTop: 4 }, itemRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, itemName: { flex: 1, fontSize: 10, lineHeight: 14 }, itemPrice: { fontSize: 10, fontWeight: '700' }, priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 5 }, grandTotal: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 3, paddingTop: 9 }, grandAmount: { fontSize: 14, fontWeight: '900' }, actionButton: { marginTop: 2 },
  success: { alignItems: 'center', gap: 8 }, successIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }, orderRow: { width: '100%', minHeight: 41, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: StyleSheet.hairlineWidth, borderRadius: 9, paddingHorizontal: 10 }, orderNumber: { fontSize: 10, fontWeight: '700' }, orderAmount: { fontSize: 10, fontWeight: '800' }, paymentAmount: { fontSize: 20, fontWeight: '900', marginTop: 10 }, accountBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, padding: 10, marginTop: 10, gap: 4 }, accountNumber: { fontSize: 17, fontWeight: '800', letterSpacing: 1 }, qrPayload: { fontSize: 10 }, error: { fontSize: 11, lineHeight: 16 },
});
