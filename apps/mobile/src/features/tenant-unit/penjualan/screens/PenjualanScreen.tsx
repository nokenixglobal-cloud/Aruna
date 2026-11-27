//==========================================================================
//apps\mobile\src\features\tenant-unit\penjualan\screens\PenjualanScreen.tsx
//==========================================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppBarcodeScannerSheet } from '@/components/ui/overlays/AppBarcodeScannerSheet';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useAuth } from '@/contexts/auth-context';
import { useCustomers, type Customer } from '@/features/tenant-unit/customers';
import { fetchCompanyDashboardMenus, fetchTenantDashboardMenus, type DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import { useTheme } from '@/theme';
import { usePosData } from '../hooks/usePosData';
import { usePosCart } from '../hooks/usePosCart';
import { PosProductCard } from '../components/PosProductCard';
import { PosPendingOrdersSheet } from '../components/PosPendingOrdersSheet';
import { PosCartSheet, type PosPaymentDraft } from '../components/PosCartSheet';
import { formatRupiah } from '../utils/currency';
import { calculateTotals } from '../utils/calculator';
import { mapPosOrderPaymentItems } from '../utils/pos-order.utils';
import { submitPosCheckout } from '../services/penjualan.service';
import type { PosCustomer, PosOrder } from '../types/penjualan.types';

export function PenjualanScreen({ contextUuid }: { contextUuid: string }) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const data = usePosData(contextUuid);
  const [ordersModuleAvailable, setOrdersModuleAvailable] = useState(false);
  const customerData = useCustomers({ token, scope: data.scope, contextUuid, companyId: data.companyId, isActive: true });
  const cart = usePosCart(data.settings);
  const [search, setSearch] = useState('');
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState<PosOrder | null>(null);
  const [customer, setCustomer] = useState<PosCustomer>({ name: '' });
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [creditLimit, setCreditLimit] = useState(0);
  const posCustomerBeforeOrder = useRef<{ customer: PosCustomer; selectedCustomer: Customer | null; creditLimit: number } | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const orderPaymentItems = useMemo(() => paymentOrder ? mapPosOrderPaymentItems(paymentOrder.id, paymentOrder.items) : [], [paymentOrder]);
  const orderPaymentTotals = useMemo(() => calculateTotals(orderPaymentItems, data.settings), [data.settings, orderPaymentItems]);

  useEffect(() => {
    if (!token || !data.scope) {
      setOrdersModuleAvailable(false);
      return;
    }
    let active = true;
    setOrdersModuleAvailable(false);
    const loadMenus = data.scope === 'TENANT' ? fetchTenantDashboardMenus(token, contextUuid) : fetchCompanyDashboardMenus(token);
    void loadMenus
      .then((menus) => { if (active) setOrdersModuleAvailable(hasPosOrdersModule(menus)); })
      .catch(() => { if (active) setOrdersModuleAvailable(false); });
    return () => { active = false; };
  }, [contextUuid, data.scope, token]);

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return query ? data.products.filter((item) => [item.name, item.brand_name, item.barcode, ...item.units.map((unit) => unit.barcode)].filter(Boolean).join(' ').toLocaleLowerCase('id-ID').includes(query)) : data.products;
  }, [data.products, search]);

  if (!token || !user) return <Redirect href="/login" />;

  const selectCustomer = (next: Customer | null) => {
    setSelectedCustomer(next);
    setCustomer(next ? {
      id: next.id,
      name: next.name,
      phone: next.phone ?? undefined,
      email: next.email ?? undefined,
      address: next.address ?? undefined,
      credit_limit: Number(next.credit_limit ?? 0),
    } : { name: '' });
    setCreditLimit(Number(next?.credit_limit ?? 0));
  };

  const restorePosCustomer = () => {
    const previous = posCustomerBeforeOrder.current;
    if (!previous) return;
    setCustomer(previous.customer);
    setSelectedCustomer(previous.selectedCustomer);
    setCreditLimit(previous.creditLimit);
    posCustomerBeforeOrder.current = null;
  };

  const closeCartSheet = () => {
    if (paymentOrder) restorePosCustomer();
    setCartOpen(false);
    setPaymentOrder(null);
  };

  const selectOrder = (order: PosOrder) => {
    if (!posCustomerBeforeOrder.current) {
      posCustomerBeforeOrder.current = { customer, selectedCustomer, creditLimit };
    }
    const matchedCustomer = customerData.customers.find((candidate) =>
      (order.customer_phone && candidate.phone === order.customer_phone) ||
      (order.customer_name && candidate.name.trim().toLocaleLowerCase('id-ID') === order.customer_name.trim().toLocaleLowerCase('id-ID')),
    ) ?? null;
    if (matchedCustomer) selectCustomer(matchedCustomer);
    else {
      setSelectedCustomer(null);
      setCustomer({ name: order.customer_name ?? '', phone: order.customer_phone ?? '', address: order.customer_address ?? '' });
      setCreditLimit(0);
    }
    setOrdersOpen(false);
    setPaymentOrder(order);
    setCartOpen(true);
  };

  const checkout = async (draft: PosPaymentDraft) => {
    const transactionItems = paymentOrder ? orderPaymentItems : cart.items;
    const transactionTotals = paymentOrder ? orderPaymentTotals : cart.totals;
    if (!token || !data.scope || transactionItems.length === 0) return;
    setCheckoutLoading(true);
    setCheckoutError('');
    try {
      const totals = transactionTotals;
      const result = await submitPosCheckout(token, contextUuid, data.scope, {
        customer,
        payment: {
          method: draft.account.account_type,
          payMode: draft.payMode,
          paid: draft.paid,
          total: draft.total,
          remaining: draft.remaining,
          cash_account_id: draft.account.id,
          payment_channel: null,
        },
        cash_account_id: draft.account.id,
        order_id: paymentOrder?.id ?? null,
        warehouse_id: transactionItems[0]?.warehouse_id ?? null,
        totals: { subtotal: totals.subtotal, discount: totals.discount, tax: totals.tax, service: totals.service, grand_total: totals.grandTotal },
        items: transactionItems.map((item) => ({
          product_id: item.product_id || null,
          variant_id: item.variant_id,
          assembled_id: item.assembled_id ?? null,
          warehouse_id: item.warehouse_id ?? null,
          name: item.name,
          qty: item.qty,
          ...(item.unit_id ? { unit_id: item.unit_id } : {}),
          price: item.unit_price,
          subtotal: item.qty * item.unit_price,
        })),
      });
      if (paymentOrder) restorePosCustomer();
      else {
        cart.clear();
        setCustomer({ name: '' });
        setSelectedCustomer(null);
        setCreditLimit(0);
      }
      setCartOpen(false);
      setPaymentOrder(null);
      Alert.alert('Penjualan berhasil', result?.message ?? `Transaksi ${result?.invoice_number ?? result?.transaction_id ?? ''} berhasil disimpan.`);
      await data.reload();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Checkout penjualan gagal.';
      setCheckoutError(message);
      throw new Error(message);
    } finally {
      setCheckoutLoading(false);
    }
  };

  const goBack = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any);
  const itemCount = cart.items.reduce((sum, item) => sum + item.qty, 0);
  const showOrdersButton = ordersModuleAvailable && data.orders.length > 0;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Penjualan" subtitle={<><Text style={{ fontSize: 8 }}>POS </Text><Text style={{ color: tokens.foreground, fontWeight: '800' }}>{data.contextName.trim() || (data.scope === 'UNIT' ? 'Unit usaha' : 'Tenant')}</Text></>} onBack={goBack} backAccessibilityLabel="Kembali ke dashboard usaha" trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang data penjualan" onPress={() => void data.reload()} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    {data.loading ? <View style={styles.state}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat produk dan pengaturan POS…</Text></View> : data.error ? <View style={styles.errorWrap}><AppCard padding={14} radius={8}><Text style={[styles.errorTitle, { color: palette.danger }]}>Penjualan belum dapat dimuat</Text><Text style={[styles.stateText, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" onPress={() => void data.reload()} style={styles.retry} /></AppCard></View> : <>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.sectionHeader}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={17} tintColor={palette.primary} /></View><View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pilih Produk</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{filteredProducts.length} produk tersedia</Text></View>{showOrdersButton && <Pressable accessibilityRole="button" accessibilityLabel={`Pesanan menunggu pembayaran, ${data.orders.length} pesanan`} onPress={() => setOrdersOpen(true)} style={[styles.ordersButton, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'doc.text', android: 'receipt_long', web: 'receipt_long' }} size={14} tintColor={palette.primary} /><Text style={[styles.ordersButtonText, { color: tokens.foreground }]}>Pesanan</Text><View style={[styles.ordersBadge, { backgroundColor: palette.danger }]}><Text style={styles.ordersBadgeText}>{data.orders.length > 99 ? '99+' : data.orders.length}</Text></View></Pressable>}</View>
        <View style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}><SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={16} tintColor={tokens.textSoft} /><TextInput value={search} onChangeText={setSearch} placeholder="Cari produk atau pindai barcode…" placeholderTextColor={tokens.inputPlaceholder} returnKeyType="search" style={[styles.searchInput, { color: tokens.inputText }]} /><Pressable accessibilityRole="button" accessibilityLabel="Pindai barcode untuk mencari produk" onPress={() => setBarcodeScannerOpen(true)} style={styles.scanButton}><SymbolView name={{ ios: 'barcode.viewfinder', android: 'document_scanner', web: 'document_scanner' }} size={18} tintColor={palette.primary} /></Pressable></View>
        {filteredProducts.length ? <View style={styles.grid}>{filteredProducts.map((product) => <PosProductCard key={product.id} product={product} onAdd={cart.add} />)}</View> : <AppCard padding={18} radius={8} style={styles.empty}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={24} tintColor={tokens.textMuted} /><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>{search ? 'Produk tidak ditemukan' : 'Belum ada produk untuk dijual'}</Text><Text style={[styles.stateText, { color: tokens.textSoft }]}>{search ? 'Coba kata pencarian lain.' : 'Pastikan katalog dan stok usaha sudah tersedia.'}</Text></AppCard>}
        {!!checkoutError && <Text style={[styles.inlineError, { color: palette.danger }]}>{checkoutError}</Text>}
      </ScrollView>
      <AppStickyActionCard>
        <View style={styles.totalCopy}><Text style={[styles.totalLabel, { color: tokens.textSoft }]}>{itemCount} barang dalam keranjang</Text><Text numberOfLines={1} style={[styles.totalValue, { color: palette.primary }]}>{formatRupiah(cart.totals.grandTotal)}</Text></View>
        <AppButton title="Keranjang" onPress={() => setCartOpen(true)} disabled={!itemCount} style={[styles.cartButton, { alignSelf: 'center' }]}><View style={styles.cartButtonContent}><SymbolView name={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} size={16} tintColor={palette.primaryForeground} /><Text style={[styles.cartButtonText, { color: palette.primaryForeground }]}>Keranjang</Text></View>{itemCount > 0 && <View style={[styles.cartBadge, { backgroundColor: palette.danger }]}><Text style={styles.cartBadgeText}>{itemCount > 99 ? '99+' : itemCount}</Text></View>}</AppButton>
      </AppStickyActionCard>
    </>}
    <PosPendingOrdersSheet visible={ordersOpen} orders={data.orders} onClose={() => setOrdersOpen(false)} onSelect={selectOrder} />
    <PosCartSheet visible={cartOpen} onClose={closeCartSheet} items={cart.items} totals={cart.totals} paymentItems={orderPaymentItems} paymentTotals={orderPaymentTotals} customers={customerData.customers} selectedCustomer={selectedCustomer} customersLoading={customerData.loading} customerError={customerData.error} paymentOrder={paymentOrder} accounts={data.accounts} creditLimit={creditLimit} onQty={cart.setQty} onUnit={cart.setUnit} onRemove={cart.remove} onSelectCustomer={selectCustomer} onCheckout={checkout} loading={checkoutLoading} />
    <AppBarcodeScannerSheet visible={barcodeScannerOpen} onClose={() => setBarcodeScannerOpen(false)} onBarcodeScanned={(barcode) => { setSearch(barcode); setBarcodeScannerOpen(false); }} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, content: { paddingHorizontal: 7, paddingTop: 10, paddingBottom: 18, gap: 10 }, state: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 9 }, stateText: { fontSize: 9, lineHeight: 14 }, errorWrap: { flex: 1, justifyContent: 'center', padding: 14 }, errorTitle: { fontSize: 12, fontWeight: '800', marginBottom: 6 }, retry: { marginTop: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 9 }, sectionIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 8, lineHeight: 12 }, ordersButton: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 9 }, ordersButtonText: { fontSize: 9, fontWeight: '800' }, ordersBadge: { position: 'absolute', top: -6, right: -6, minWidth: 17, height: 17, alignItems: 'center', justifyContent: 'center', borderRadius: 9, paddingHorizontal: 3, borderWidth: 1, borderColor: '#FFFFFF' }, ordersBadgeText: { color: '#FFFFFF', fontSize: 8, fontWeight: '900' }, searchBox: { minHeight: 39, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, paddingHorizontal: 10 }, searchInput: { flex: 1, minWidth: 0, paddingVertical: 7, fontSize: 10 }, scanButton: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, empty: { alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 150 }, emptyTitle: { fontSize: 11, fontWeight: '800', textAlign: 'center' }, inlineError: { fontSize: 9 },
  totalCopy: { flex: 1, minWidth: 0, gap: 2 }, totalLabel: { fontSize: 8 }, totalValue: { fontSize: 15, fontWeight: '900' }, cartButton: { minWidth: 118, minHeight: 42, paddingHorizontal: 14, borderRadius: 8 }, cartButtonContent: { flexDirection: 'row', alignItems: 'center', gap: 6 }, cartButtonText: { fontSize: 11, fontWeight: '800' }, cartBadge: { position: 'absolute', top: -5, right: -4, minWidth: 17, height: 17, alignItems: 'center', justifyContent: 'center', borderRadius: 9, paddingHorizontal: 3, borderWidth: 1, borderColor: '#fff' }, cartBadgeText: { color: '#fff', fontSize: 8, fontWeight: '800' },
});

function hasPosOrdersModule(menus: DashboardMenuItem[]): boolean {
  return menus.some((menu) => {
    const identity = `${menu.key ?? ''} ${menu.label ?? ''} ${menu.name ?? ''} ${menu.route ?? ''}`.toLocaleLowerCase('id-ID');
    const isMarketplaceOrder = /marketplace/.test(identity);
    const key = String(menu.key ?? '').toLocaleLowerCase('id-ID');
    const route = String(menu.route ?? '').toLocaleLowerCase('id-ID');
    const labels = [menu.label, menu.name].map((value) => String(value ?? '').trim().toLocaleLowerCase('id-ID'));
    const identifiesOrders = /(^|[^a-z0-9])(?:pesanan|orders?)(?=$|[^a-z0-9])/.test(key)
      || /(?:^|\/)(?:pesanan|orders?)(?:\/|$)/.test(route)
      || labels.some((label) => /^(?:pesanan|orders?|pesanan pos|pesanan dashboard)$/.test(label));
    return (!isMarketplaceOrder && identifiesOrders) || hasPosOrdersModule(menu.children ?? []);
  });
}
