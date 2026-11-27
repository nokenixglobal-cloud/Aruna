import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppIconButton } from '@/components/ui/buttons/AppIconButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppBarcodeScannerSheet } from '@/components/ui/overlays/AppBarcodeScannerSheet';
import { useAuth } from '@/contexts/auth-context';
import { CustomerDetailSheet, useCustomers } from '@/features/tenant-unit/customers';
import type { Customer } from '@/features/tenant-unit/customers';
import { useTheme } from '@/theme';
import { createOrder } from '../services/order-create.service';
import type { OrderMode } from '../types/order.types';
import type { OrderCreateCartItem, OrderCreateManpower, OrderCreateProduct } from '../types/order-create.types';
import { calculateOrderItem, formatOrderCurrency, formatOrderNumber, getOrderCalculationType, orderDimensionUnit } from '../utils/order-create.utils';
import { useOrderCreateData } from '../hooks/useOrderCreateData';

type Props = { contextUuid: string; mode: OrderMode; contextName: string; companyId?: string | null };

export function OrderCreateScreen({ contextUuid, mode, contextName, companyId }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useOrderCreateData(token, mode, contextUuid);
  const customerData = useCustomers({ token, scope: mode, contextUuid, companyId, isActive: true });
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false);
  const [barcodeScanError, setBarcodeScanError] = useState('');
  const [picId, setPicId] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedUnitId, setSelectedUnitId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [quantityFocused, setQuantityFocused] = useState(false);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [depth, setDepth] = useState('');
  const [customValue, setCustomValue] = useState('');
  const [dpAmount, setDpAmount] = useState('0');
  const [cart, setCart] = useState<OrderCreateCartItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const selectedProduct = data.products.find((item) => item.id === selectedProductId) ?? null;
  const selectedUnit = selectedProduct?.units.find((item) => item.id === selectedUnitId) ?? selectedProduct?.units.find((item) => item.isBase) ?? selectedProduct?.units[0];
  const activeProduct = selectedProduct && selectedUnit ? { ...selectedProduct, price: selectedUnit.price, unitName: selectedUnit.name } : selectedProduct;
  const currentValues = {
    quantity: formatOrderNumber(quantity), width: formatOrderNumber(width), height: formatOrderNumber(height),
    depth: formatOrderNumber(depth), customValue: formatOrderNumber(customValue),
  };
  const currentCalculation = activeProduct ? calculateOrderItem(activeProduct, currentValues) : null;
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.totalPrice, 0), [cart]);
  const grandTotal = subtotal;
  const selectedPic = data.manpower.find((person) => person.id === picId) ?? null;
  const customersOptions = useMemo(() => customerData.customers.map((item: Customer) => ({
    label: item.name,
    value: String(item.id),
    description: [item.phone, item.email].filter(Boolean).join(' · ') || item.address || 'Customer terdaftar',
  })), [customerData.customers]);
  const productOptions = useMemo(() => data.products.map((item) => ({
    label: item.name,
    value: item.id,
    description: [item.barcode ? `Barcode: ${item.barcode}` : null, `${formatOrderCurrency(item.price)} / ${item.unitName}`, item.productType === 'assembled' ? 'Produk rakitan' : null].filter(Boolean).join(' · '),
  })), [data.products]);
  const picOptions = useMemo(() => data.manpower.map((item: OrderCreateManpower) => ({ label: item.name, value: item.id, description: [item.position, item.phone].filter(Boolean).join(' · ') })), [data.manpower]);
  const type = activeProduct ? getOrderCalculationType(activeProduct) : 'unit';
  const needsWidth = ['m', 'cm', 'mm', 'm2', 'cm2', 'mm2', 'm3', 'cm3', 'mm3'].includes(type);
  const needsHeight = ['m2', 'cm2', 'mm2', 'm3', 'cm3', 'mm3'].includes(type);
  const needsDepth = ['m3', 'cm3', 'mm3'].includes(type);
  const needsCustom = type === 'custom';
  const dimensionUnit = activeProduct ? orderDimensionUnit(type) : 'm';
  const validDimensions = (!needsWidth || currentValues.width > 0) && (!needsHeight || currentValues.height > 0) && (!needsDepth || currentValues.depth > 0) && (!needsCustom || currentValues.customValue > 0);
  const canAddProduct = Boolean(activeProduct && currentValues.quantity > 0 && validDimensions && (currentCalculation?.totalPrice ?? 0) > 0);
  const customerValid = Boolean(customer && customer.name.trim() && customer.phone.trim());
  const formValid = customerValid && (mode === 'TENANT' || Boolean(selectedPic)) && cart.length > 0 && grandTotal > 0;
  const setNumber = (setter: (value: string) => void) => (value: string) => setter(value.replace(/[^0-9.,]/g, ''));
  const setQuantityInput = (value: string) => {
    const normalized = value.replace(/,/g, '.').replace(/[^0-9.]/g, '');
    const separatorIndex = normalized.indexOf('.');
    if (separatorIndex < 0) {
      setQuantity(normalized);
      return;
    }
    const integerPart = normalized.slice(0, separatorIndex) || '0';
    const fractionPart = normalized.slice(separatorIndex + 1).replace(/\./g, '').slice(0, 2);
    setQuantity(`${integerPart}.${fractionPart}`);
  };
  const quantityDisplay = quantityFocused || !quantity ? quantity : Number(formatOrderNumber(quantity)).toFixed(2);
  const setPickupTimeInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    setPickupTime(digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits);
  };
  const setDpAmountInput = (value: string) => setDpAmount(value.replace(/\D/g, ''));
  const formattedDpAmount = dpAmount ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(dpAmount) || 0) : '';

  const chooseCustomer = (id: string) => {
    const record = customerData.customers.find((item: Customer) => String(item.id) === id);
    setCustomer(record ?? null);
  };

  const chooseProduct = (id: string) => {
    const product = data.products.find((item) => item.id === id);
    setBarcodeScanError('');
    setSelectedProductId(id);
    setSelectedUnitId(product?.units.find((item) => item.isBase)?.id ?? product?.units[0]?.id ?? '');
    setQuantity('1');
    setWidth(''); setHeight(''); setDepth(''); setCustomValue('');
  };

  const clearProductSelection = () => {
    setSelectedProductId('');
    setSelectedUnitId('');
    setQuantity('1');
    setWidth(''); setHeight(''); setDepth(''); setCustomValue('');
    setBarcodeScanError('');
  };

  const handleBarcodeScanned = (barcode: string) => {
    const normalizedBarcode = barcode.trim().toLocaleLowerCase('id-ID');
    const product = data.products.find((item) => item.barcode?.trim().toLocaleLowerCase('id-ID') === normalizedBarcode);
    setBarcodeScannerOpen(false);
    if (product) {
      chooseProduct(product.id);
      return;
    }
    setBarcodeScanError(`Barcode “${barcode}” belum ditemukan di katalog produk ini.`);
  };

  const addProduct = () => {
    if (!activeProduct || !currentCalculation || !canAddProduct) return;
    const meta = {
      ...currentCalculation.meta,
      unit_id: selectedUnit?.id ?? null,
      unit_name: selectedUnit?.name ?? activeProduct.unitName,
      calculation_type: activeProduct.calculationType,
    };
    setCart((items) => [...items, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      product: activeProduct,
      quantity: currentValues.quantity,
      width: currentValues.width,
      height: currentValues.height,
      depth: currentValues.depth,
      customValue: currentValues.customValue,
      meta,
      basePrice: currentCalculation.basePrice,
      totalPrice: currentCalculation.totalPrice,
    }]);
    setSelectedProductId(''); setSelectedUnitId(''); setQuantity('1');
    setWidth(''); setHeight(''); setDepth(''); setCustomValue('');
  };

  const submit = async (sendToCashier: boolean) => {
    if (!token || saving) return;
    setSubmitError('');
    if (!customerValid) { setSubmitError('Nama dan nomor HP customer wajib diisi.'); return; }
    if (mode === 'UNIT' && !selectedPic) { setSubmitError('PIC / manpower wajib dipilih untuk unit usaha.'); return; }
    if (!cart.length || grandTotal <= 0) { setSubmitError('Tambahkan minimal satu item dengan nilai pesanan di atas nol.'); return; }
    setSaving(true);
    try {
      const ownership = mode === 'TENANT' ? { tenant_id: contextUuid, unit_uuid: null } : { tenant_id: null, unit_uuid: contextUuid };
      const items = cart.map((item) => ({
        ...ownership,
        product_type: item.product.productType,
        product_id: item.product.productType === 'assembled' ? null : item.product.productId,
        variant_id: item.product.productType === 'assembled' ? null : item.product.variantId,
        assembled_id: item.product.assembledId,
        name: item.product.name,
        quantity: item.quantity,
        base_price: item.basePrice,
        total_price: item.totalPrice,
        meta_json: item.meta,
        assembled_spec: item.product.productType === 'assembled' ? { ...(item.product.assembledSpec ?? {}), total_price: item.basePrice } : undefined,
      }));
      await createOrder(token, {
        ...ownership,
        order_number: `ORD-${Date.now()}`,
        order_date: new Date().toISOString(),
        status: sendToCashier ? 'waiting_payment' : 'draft',
        total_amount: grandTotal,
        dp_amount: Math.min(formatOrderNumber(dpAmount), grandTotal),
        tax_amount: 0,
        service_amount: 0,
        customer_name: customer!.name.trim(),
        customer_phone: customer!.phone.trim(),
        customer_email: customer!.email?.trim() || null,
        customer_address: customer!.address?.trim() || null,
        pic_id: mode === 'UNIT' ? selectedPic?.id ?? null : null,
        pic_name: mode === 'UNIT' ? selectedPic?.name ?? null : null,
        pic_phone: mode === 'UNIT' ? selectedPic?.phone || null : null,
        pickup_date: pickupDate || null,
        pickup_time: pickupTime || null,
        notes: mode === 'UNIT' ? notes.trim() || null : null,
        payment_status: sendToCashier ? 'waiting' : 'unpaid',
        production_status: 'queue',
        items,
      });
      Alert.alert(sendToCashier ? 'Pesanan dikirim' : 'Draft tersimpan', sendToCashier ? 'Pesanan berhasil dikirim ke kasir.' : 'Draft pesanan berhasil disimpan.');
      router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/pesanan` as any);
    } catch (cause) {
      setSubmitError(cause instanceof Error ? cause.message : 'Pesanan gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const confirmSend = () => Alert.alert('Kirim ke kasir?', 'Pesanan akan dibuat dengan status menunggu pembayaran.', [
    { text: 'Batal', style: 'cancel' },
    { text: 'Kirim', onPress: () => { void submit(true); } },
  ]);

  const goBack = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}/pesanan` as any);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Pesanan Baru" subtitle={<><Text style={{ fontSize: 8 }}>Buat pesanan untuk </Text><Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha')}</Text></>} onBack={goBack} />
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload()} tintColor={palette.primary} />}>
        <SectionHeading icon="customer" title="Data customer" subtitle="Cari customer dengan nama, nomor HP, atau email." />
        <AppSearchableSelect label="Cari customer" required placeholder={customerData.loading ? 'Memuat customer...' : 'Pilih customer'} searchPlaceholder="Cari nama, nomor HP, atau email..." emptyMessage="Customer tidak ditemukan. Periksa nama, nomor HP, atau email." helperText={customerData.customers.length ? 'Pencarian nama, nomor HP, dan email.' : 'Belum ada data customer pada konteks ini.'} error={customerData.error || undefined} options={customersOptions} value={customer?.id ?? null} disabled={customerData.loading} onValueChange={chooseCustomer} clearAction={customer ? { label: 'Batalkan pilihan customer', onPress: () => setCustomer(null) } : undefined} />
        {customer ? <Pressable accessibilityRole="button" accessibilityLabel={`Lihat detail customer ${customer.name}`} onPress={() => setCustomerDetailOpen(true)} style={[styles.customerDetails, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
          <View style={styles.customerNameRow}><SymbolView name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }} size={18} tintColor={palette.primary} /><Text numberOfLines={1} style={[styles.customerName, { color: tokens.foreground }]}>{customer.name}</Text><Text style={[styles.customerSeparator, { color: tokens.textMuted }]}>|</Text><Text numberOfLines={1} style={[styles.customerType, { color: palette.primary }]}>{`Type: ${customer.customer_type?.name || (customer.is_company ? 'Badan usaha' : customer.is_company === false ? 'Perorangan' : '—')}`}</Text></View>
          <View style={styles.customerContactRow}><View style={styles.customerMetaItem}><SymbolView name={{ ios: 'envelope.fill', android: 'email', web: 'email' }} size={11} tintColor={tokens.textSoft} /><Text numberOfLines={1} style={[styles.customerContact, { color: tokens.textSoft }]}>{customer.email || '—'}</Text></View><Text style={[styles.customerSeparator, { color: tokens.textMuted }]}>·</Text><View style={styles.customerMetaItem}><SymbolView name={{ ios: 'phone.fill', android: 'call', web: 'call' }} size={11} tintColor={tokens.textSoft} /><Text numberOfLines={1} style={[styles.customerContact, { color: tokens.textSoft }]}>{customer.phone || '—'}</Text></View></View>
          <View style={styles.customerAddressRow}><SymbolView name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} size={12} tintColor={tokens.textSoft} /><Text numberOfLines={1} style={[styles.customerContact, styles.customerAddressText, { color: tokens.textSoft }]}>{customer.address || 'Alamat belum diisi'}</Text></View>
        </Pressable> : <View style={styles.customerHint}><SymbolView name={{ ios: 'person.text.rectangle', android: 'contact_page', web: 'contact_page' }} size={16} tintColor={tokens.textSoft} /><Text style={[styles.helper, { color: tokens.textSoft }]}>{customerData.loading ? 'Memuat daftar customer...' : 'Detail customer akan tampil setelah dipilih.'}</Text></View>}
        <CustomerDetailSheet customer={customerDetailOpen ? customer : null} onClose={() => setCustomerDetailOpen(false)} showEditButton={false} />

        <SectionHeading icon="deadline" title="Deadline pesanan" subtitle="Atur waktu penyelesaian bila diperlukan." />
        <AppCard padding={10} radius={8} style={styles.sectionCard}>
          <AppDatePicker label="Tanggal selesai" value={pickupDate} onChange={setPickupDate} placeholder="Pilih tanggal" />
          <AppTextInput label="Waktu selesai" value={pickupTime} onChangeText={setPickupTimeInput} placeholder="00:00" keyboardType="numbers-and-punctuation" maxLength={5} />
        </AppCard>

        {mode === 'UNIT' && <>
          <SectionHeading icon="pic" title="PIC / Manpower" subtitle="Pilih penanggung jawab pesanan unit usaha." />
          <AppCard padding={10} radius={8} style={styles.sectionCard}>
            <AppSearchableSelect label="Penanggung jawab" required placeholder={data.loading ? 'Memuat PIC...' : 'Pilih PIC / manpower'} searchPlaceholder="Cari nama, jabatan, atau nomor HP..." emptyMessage="PIC / manpower tidak ditemukan." options={picOptions} value={picId || null} disabled={data.loading} onValueChange={(value) => setPicId(value)} />
            {data.manpowerError ? <Text style={[styles.errorText, { color: palette.danger }]}>{data.manpowerError}</Text> : null}
            {selectedPic && <View style={[styles.picInfo, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}><Text style={[styles.picName, { color: tokens.foreground }]}>{selectedPic.name}</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>{[selectedPic.position, selectedPic.phone].filter(Boolean).join(' · ') || 'PIC terpilih'}</Text></View>}
            <AppTextArea label="Keterangan pesanan" value={notes} onChangeText={setNotes} placeholder="Tambahkan catatan untuk pesanan..." minHeight={78} />
          </AppCard>
        </>}

        <SectionHeading icon="products" title="Produk pesanan" subtitle="Pilih produk, atur satuan dan jumlah, lalu tambahkan." />
        <AppCard padding={10} radius={8} style={styles.sectionCard}>
          {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.helper, { color: tokens.textSoft }]}>Memuat katalog produk...</Text></View>
            : data.error ? <View style={styles.errorBlock}><Text style={[styles.errorText, { color: palette.danger }]}>{data.error}</Text><AppButton title="Muat ulang" variant="outline" size="small" onPress={() => void data.reload()} /></View>
              : <AppSearchableSelect label="Cari produk" required placeholder="Cari nama atau barcode produk" searchPlaceholder="Ketik nama atau barcode..." helperText="Input nama/barcode produk." options={productOptions} value={selectedProductId || null} onValueChange={chooseProduct} emptyMessage="Produk tidak ditemukan. Coba periksa nama atau barcode." clearAction={selectedProduct ? { label: 'Batalkan pilihan produk', onPress: clearProductSelection } : undefined} trailingAction={{ label: 'Pindai barcode produk', icon: <SymbolView name={{ ios: 'barcode.viewfinder', android: 'document_scanner', web: 'document_scanner' }} size={17} tintColor={palette.primary} />, onPress: () => { setBarcodeScanError(''); setBarcodeScannerOpen(true); } }} />}
          {!!barcodeScanError && <Text style={[styles.errorText, { color: palette.danger }]}>{barcodeScanError}</Text>}
          {activeProduct && <View style={[styles.productPanel, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
            <View style={styles.productTitleRow}><View style={{ flex: 1, minWidth: 0 }}><Text numberOfLines={2} style={[styles.productName, { color: tokens.foreground }]}>{activeProduct.name}</Text><View style={styles.productMetaRow}><Text numberOfLines={1} style={[styles.helper, styles.productPrice, { color: tokens.textSoft }]}>{formatOrderCurrency(activeProduct.price)} / {activeProduct.unitName}</Text><Text numberOfLines={1} style={[styles.helper, styles.productStock, { color: tokens.textSoft }]}>Stok: {activeProduct.stock == null ? '—' : String(activeProduct.stock)} {activeProduct.stockUnitName || 'satuan dasar'}</Text></View></View><View style={[styles.productType, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.productTypeText, { color: palette.primary }]}>{activeProduct.productType === 'assembled' ? 'Rakitan' : 'Katalog'}</Text></View></View>
            {activeProduct.units.length > 1 && <AppSearchableSelect label="Satuan" placeholder="Pilih satuan" options={activeProduct.units.map((unit) => ({ label: unit.name, value: unit.id, description: formatOrderCurrency(unit.price) }))} value={selectedUnitId || null} onValueChange={setSelectedUnitId} />}
            {(needsWidth || needsHeight || needsDepth) && <View style={styles.dimensionGroup}><Text style={[styles.fieldCaption, { color: tokens.textSoft }]}>Ukuran dalam {dimensionUnit}</Text><View style={styles.dimensionRow}>
              {needsWidth && <View style={styles.dimensionInput}><AppTextInput label={type === 'm' || type === 'cm' || type === 'mm' ? `Panjang (${dimensionUnit})` : `Panjang (${dimensionUnit})`} value={width} onChangeText={setNumber(setWidth)} placeholder="0" keyboardType="decimal-pad" /></View>}
              {needsHeight && <View style={styles.dimensionInput}><AppTextInput label={`Lebar (${dimensionUnit})`} value={height} onChangeText={setNumber(setHeight)} placeholder="0" keyboardType="decimal-pad" /></View>}
              {needsDepth && <View style={styles.dimensionInput}><AppTextInput label={`Tinggi (${dimensionUnit})`} value={depth} onChangeText={setNumber(setDepth)} placeholder="0" keyboardType="decimal-pad" /></View>}
            </View></View>}
            {needsCustom && <AppTextInput label="Nilai perhitungan" value={customValue} onChangeText={setNumber(setCustomValue)} placeholder="Masukkan nilai" keyboardType="decimal-pad" />}
            <View style={styles.quantityRow}><View style={styles.quantityInput}><AppTextInput label="Jumlah" required value={quantityDisplay} onChangeText={setQuantityInput} onFocus={() => setQuantityFocused(true)} onBlur={() => setQuantityFocused(false)} placeholder="0.00" keyboardType="decimal-pad" style={styles.numericInput} /></View><View style={styles.linePreview}><Text style={[styles.helper, { color: tokens.textSoft }]}>Nilai item</Text><Text numberOfLines={1} style={[styles.lineTotal, { color: palette.primary }]}>{formatOrderCurrency(currentCalculation?.totalPrice ?? 0)}</Text></View></View>
            <AppButton title="Tambahkan ke pesanan" size="small" disabled={!canAddProduct} onPress={addProduct} style={styles.addButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Tambahkan ke pesanan</Text></View></AppButton>
          </View>}
        </AppCard>

        <SectionHeading icon="cart" title="Daftar item" subtitle={`${cart.length} item ditambahkan ke pesanan.`} />
        {cart.length ? <View style={styles.cartList}>{cart.map((item) => <AppCard key={item.id} padding={10} radius={8} style={styles.cartCard}>
          <View style={styles.cartTop}><View style={styles.cartCopy}><Text numberOfLines={2} style={[styles.cartName, { color: tokens.foreground }]}>{item.product.name}</Text><Text style={[styles.helper, { color: tokens.textSoft }]}>{item.quantity} × {formatOrderCurrency(item.basePrice)} / {item.product.unitName}</Text>{(item.width || item.height || item.depth || item.customValue) ? <Text style={[styles.helper, { color: tokens.textSoft }]}>{[item.width && `P ${item.width}`, item.height && `L ${item.height}`, item.depth && `T ${item.depth}`, item.customValue && `Nilai ${item.customValue}`].filter(Boolean).join(' · ')}</Text> : null}</View>
            <AppIconButton label={`Hapus ${item.product.name}`} hint={`Hapus ${item.product.name} dari daftar item`} variant="secondary" size="small" onPress={() => setCart((current) => current.filter((row) => row.id !== item.id))} style={styles.removeButton}><SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }} size={16} tintColor={palette.danger} /></AppIconButton></View>
          <View style={[styles.cartTotal, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.helper, { color: tokens.textSoft }]}>Total item</Text><Text style={[styles.cartAmount, { color: tokens.foreground }]}>{formatOrderCurrency(item.totalPrice)}</Text></View>
        </AppCard>)}</View> : <AppEmptyState icon={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} title="Belum ada item" description="Pilih produk di atas untuk mulai menyusun pesanan." style={styles.emptyCart} />}

        <SectionHeading icon="summary" title="Ringkasan pembayaran" subtitle="PPN mengikuti pengaturan usaha." />
        <AppCard padding={10} radius={8} style={styles.summaryCard}>
          <SummaryRow label="Subtotal" value={formatOrderCurrency(subtotal)} color={tokens.foreground} />
          <SummaryRow label="PPN" value="—" color={tokens.textSoft} />
          <View style={[styles.grandTotalRow, { borderTopColor: tokens.borderSoft }]}><Text style={[styles.grandLabel, { color: tokens.foreground }]}>Total pesanan</Text><Text numberOfLines={1} style={[styles.grandValue, { color: palette.primary }]}>{formatOrderCurrency(grandTotal)}</Text></View>
          <AppTextInput label="Uang muka (DP)" value={formattedDpAmount} onChangeText={setDpAmountInput} placeholder="0" keyboardType="number-pad" style={{ textAlign: 'right' }} leading={<Text style={{ color: tokens.textSoft, fontSize: 10, fontWeight: '700' }}>Rp.</Text>} helperText={`Maksimal ${formatOrderCurrency(grandTotal)}.`} />
        </AppCard>
        {!!submitError && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.errorText, { color: palette.danger }]}>{submitError}</Text></AppCard>}
        <View style={{ height: 14 }} />
      </ScrollView>
      <AppStickyActionCard style={styles.sticky}>
        <AppButton title="Simpan Draft" size="small" variant="outline" disabled={!formValid || saving} loading={saving} onPress={() => void submit(false)} style={styles.footerButton}>
          <View style={styles.buttonContent}><SymbolView name={{ ios: 'square.and.arrow.down', android: 'save', web: 'save' }} size={15} tintColor={palette.primary} /><Text style={[styles.draftButtonText, { color: palette.primary }]}>Simpan Draft</Text></View>
        </AppButton>
        <AppButton title="Kirim ke Kasir" size="small" disabled={!formValid || saving} loading={saving} onPress={confirmSend} style={styles.footerButton}>
          <View style={styles.buttonContent}><SymbolView name={{ ios: 'paperplane.fill', android: 'send', web: 'send' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Kirim ke Kasir</Text></View>
        </AppButton>
      </AppStickyActionCard>
      <AppBarcodeScannerSheet visible={barcodeScannerOpen} onClose={() => setBarcodeScannerOpen(false)} onBarcodeScanned={handleBarcodeScanned} />
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const SECTION_ICONS = {
  customer: { ios: 'person.crop.circle', android: 'person', web: 'person' },
  deadline: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  pic: { ios: 'person.badge.key', android: 'badge', web: 'badge' },
  products: { ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' },
  cart: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  summary: { ios: 'sum', android: 'functions', web: 'functions' },
} as const;

function SectionHeading({ icon, title, subtitle }: { icon: keyof typeof SECTION_ICONS; title: string; subtitle: string }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={SECTION_ICONS[icon]} size={15} tintColor={palette.primary} /></View><View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>{title}</Text><Text numberOfLines={1} style={[styles.sectionSubtitle, { color: tokens.textSoft }]}>{subtitle}</Text></View></View>;
}

function SummaryRow({ label, value, color }: { label: string; value: string; color: string }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, { color }]}>{label}</Text><Text style={[styles.summaryValue, { color }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, flex: { flex: 1 }, content: { paddingHorizontal: 9, paddingTop: 8, paddingBottom: 16, gap: 8 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 2 }, sectionIcon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, sectionCopy: { flex: 1, minWidth: 0, gap: 1 }, sectionTitle: { fontSize: 11, fontWeight: '900' }, sectionSubtitle: { fontSize: 8, lineHeight: 11 }, sectionCard: { gap: 9 }, helper: { fontSize: 8, lineHeight: 12 },
  customerDetails: { gap: 4, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 7 }, customerNameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 }, customerName: { flex: 1, minWidth: 0, fontSize: 10, fontWeight: '900' }, customerSeparator: { fontSize: 8, fontWeight: '700' }, customerType: { flexShrink: 1, maxWidth: '42%', fontSize: 7, fontWeight: '700' }, customerContactRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 23 }, customerMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 1, minWidth: 0 }, customerEmailItem: { flex: 1 }, customerPhoneItem: { flexShrink: 0 }, customerContact: { flexShrink: 1, minWidth: 0, fontSize: 8, lineHeight: 11, fontWeight: '600' }, customerAddressRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingLeft: 23 }, customerAddressText: { flex: 1 }, customerHint: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 7, paddingTop: 3 },
  picInfo: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, padding: 8 }, picName: { fontSize: 10, fontWeight: '800' }, productPanel: { gap: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8, padding: 9 }, productTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, productName: { fontSize: 10, lineHeight: 14, fontWeight: '800' }, productMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2 }, productPrice: { flex: 1, minWidth: 0 }, productStock: { flexShrink: 0, textAlign: 'right' }, productType: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 3 }, productTypeText: { fontSize: 7, fontWeight: '800' }, dimensionGroup: { gap: 5 }, fieldCaption: { fontSize: 8, fontWeight: '700' }, dimensionRow: { flexDirection: 'row', gap: 6 }, dimensionInput: { flex: 1, minWidth: 0 }, quantityRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 }, quantityInput: { flex: 1, minWidth: 0 }, numericInput: { textAlign: 'right', fontVariant: ['tabular-nums'] }, linePreview: { flex: 1, minWidth: 0, alignItems: 'flex-end', paddingBottom: 8, gap: 2 }, lineTotal: { fontSize: 12, fontWeight: '900' }, addButton: { minHeight: 37, alignSelf: 'flex-start', borderRadius: 7, paddingHorizontal: 12 }, buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }, buttonText: { fontSize: 9, fontWeight: '800' }, draftButtonText: { fontSize: 9, fontWeight: '800' },
  cartList: { gap: 7 }, cartCard: { gap: 7 }, cartTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, cartCopy: { flex: 1, minWidth: 0, gap: 2 }, cartName: { fontSize: 10, lineHeight: 14, fontWeight: '800' }, removeButton: { width: 30, minWidth: 30, height: 30, minHeight: 30, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 7 }, cartTotal: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 6 }, cartAmount: { fontSize: 10, fontWeight: '900' }, emptyCart: { minHeight: 106 },
  summaryCard: { gap: 8 }, summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, summaryLabel: { fontSize: 9, fontWeight: '600' }, summaryValue: { fontSize: 9, fontWeight: '700' }, grandTotalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 }, grandLabel: { fontSize: 10, fontWeight: '900' }, grandValue: { flexShrink: 1, fontSize: 12, fontWeight: '900' }, errorBlock: { gap: 6 }, errorText: { fontSize: 9, lineHeight: 13, fontWeight: '600' }, loading: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, sticky: { flexDirection: 'row', gap: 7 }, footerButton: { flex: 1, minWidth: 0, minHeight: 39, paddingHorizontal: 6, borderRadius: 7 },
});
