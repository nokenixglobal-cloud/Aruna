//========================================================================
//apps\mobile\src\features\tenant-unit\products\screens\ProductsScreen.tsx
//========================================================================
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppBarcodeScannerSheet } from '@/components/ui/overlays/AppBarcodeScannerSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import type { ManagedProduct, ProductMode, ProductScope } from '../types/product.types';
import { useProducts } from '../hooks/useProducts';
import { removeProduct, toggleProduct } from '../services/products.service';
import { productStock, productState } from '../utils/product.utils';
import { ProductManagementCard } from '../components/ProductManagementCard';

type Props = { contextUuid: string; mode: ProductMode; contextName?: string };
type Filter = 'all' | 'active' | 'public' | 'draft' | 'inactive';
type ProductType = 'SIMPLE' | 'VARIANT';
type Confirmation = { product: ManagedProduct; action: 'active' | 'publish' | 'delete' };
export function ProductsScreen({ contextUuid, mode, contextName = '' }: Props) {
  const { token } = useAuth(); const { palette, tokens } = useTheme();
  const scope: ProductScope = { mode, contextUuid, tenantId: mode === 'TENANT' ? contextUuid : null, unitUuid: mode === 'UNIT' ? contextUuid : null };
  const data = useProducts(token, scope); const [query, setQuery] = useState(''); const [filter, setFilter] = useState<Filter>('all'); const [draftFilter, setDraftFilter] = useState<Filter>('all'); const [filterOpen, setFilterOpen] = useState(false); const [productType, setProductType] = useState<ProductType>('SIMPLE'); const [savingId, setSavingId] = useState(''); const [barcodeScannerOpen, setBarcodeScannerOpen] = useState(false); const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const typedProducts = useMemo(() => data.products.filter((product) => product.price_mode === (productType === 'SIMPLE' ? 'SINGLE' : 'VARIANT')), [data.products, productType]);
  const visible = useMemo(() => typedProducts.filter((product) => {
    const barcodes = [product.barcode, ...(product.units ?? []).map((unit) => unit.barcode), ...(product.variants ?? []).flatMap((variant) => [variant.barcode, ...(variant.units ?? []).map((unit) => unit.barcode)])];
    const searchText = [product.name, product.sku, product.brand_name, ...barcodes].filter(Boolean).join(' ').toLocaleLowerCase('id-ID');
    const normalizedQuery = query.trim().toLocaleLowerCase('id-ID');
    const state = productState(product);
    return (!normalizedQuery || searchText.includes(normalizedQuery)) && (filter === 'all' || filter === 'active' && state.label === 'Aktif' || filter === 'public' && product.is_published === true || filter === 'draft' && state.label === 'Draft' || filter === 'inactive' && state.label === 'Nonaktif');
  }), [filter, query, typedProducts]);
  const columns = useMemo(() => { const result: [ManagedProduct[], ManagedProduct[]] = [[], []]; visible.forEach((product, index) => result[index % 2].push(product)); return result; }, [visible]);
  const activeCount = typedProducts.filter((item) => productState(item).label === 'Aktif').length; const publicCount = typedProducts.filter((item) => item.is_published === true).length; const lowStockCount = typedProducts.filter((item) => productStock(item) <= Number(item.min_stock ?? 0)).length;
  const productTypeLabel = productType === 'SIMPLE' ? 'Produk Single' : 'Produk Varian';
  const statusLabel = filter === 'active' ? 'Aktif' : filter === 'public' ? 'Public' : filter === 'draft' ? 'Draft' : filter === 'inactive' ? 'Nonaktif' : '';
  const listTitle = 'Daftar ' + productTypeLabel + (statusLabel ? ` ${statusLabel}` : '');
  const scopePath = `/dashboard/${encodeURIComponent(contextUuid)}/products`;
  const openForm = (id?: string) => router.push((id ? `${scopePath}/${encodeURIComponent(id)}/edit` : `${scopePath}/create`) as any);
  const doAction = async (product: ManagedProduct, action: 'active' | 'publish' | 'delete') => {
    if (!token) return; setSavingId(product.id);
    try { if (action === 'delete') await removeProduct(token, scope, product.id); else await toggleProduct(token, scope, product, action); await data.reload(true); }
    catch (error) { Alert.alert('Produk belum diperbarui', error instanceof Error ? error.message : 'Coba lagi.'); }
    finally { setSavingId(''); }
  };
  const confirmDelete = (product: ManagedProduct) => setConfirmation({ product, action: 'delete' });
  const confirmAction = (product: ManagedProduct, action: 'active' | 'publish') => setConfirmation({ product, action });
  const confirmationDetails = confirmation ? confirmation.action === 'delete'
    ? { title: 'Hapus produk?', description: `${confirmation.product.name} akan dihapus dari katalog usaha. Tindakan ini tidak dapat dibatalkan.`, confirmLabel: 'Hapus', tone: 'danger' as const, icon: 'trash' as const }
    : confirmation.action === 'active'
      ? confirmation.product.is_active === false
        ? { title: 'Aktifkan produk?', description: `${confirmation.product.name} akan diaktifkan kembali.`, confirmLabel: 'Aktifkan', tone: 'primary' as const, icon: 'play' as const }
        : { title: 'Nonaktifkan produk?', description: `${confirmation.product.name} akan dinonaktifkan dan tidak tersedia untuk transaksi.`, confirmLabel: 'Nonaktifkan', tone: 'danger' as const, icon: 'pause' as const }
      : confirmation.product.is_published
        ? { title: 'Tarik dari marketplace?', description: `${confirmation.product.name} tidak lagi ditampilkan di marketplace.`, confirmLabel: 'Tarik', tone: 'danger' as const, icon: 'withdraw' as const }
        : { title: 'Tayangkan produk?', description: `${confirmation.product.name} akan ditampilkan di marketplace.`, confirmLabel: 'Tayangkan', tone: 'primary' as const, icon: 'publish' as const }
    : null;
  const runConfirmedAction = async () => {
    if (!confirmation) return;
    await doAction(confirmation.product, confirmation.action);
    setConfirmation(null);
  };
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Produk" subtitle={`${contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha')} · Katalog usaha`} onBack={() => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang produk" onPress={() => void data.reload(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload(true)} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeading}><View><Text style={[styles.eyebrow, { color: palette.primary }]}>KATALOG USAHA</Text><Text style={[styles.heading, { color: tokens.foreground }]}>Kelola produk</Text></View></View>
      <View style={styles.metrics}><SummaryMetricCard label={productType === 'SIMPLE' ? 'Produk Single' : 'Produk Varian'} value={data.loading ? '—' : typedProducts.length} icon="shippingbox" accentColor={palette.primary} hint="Dalam katalog" /><SummaryMetricCard label="Aktif" value={data.loading ? '—' : activeCount} icon="checkmark.circle" accentColor={palette.success} hint="Siap dijual" /><SummaryMetricCard label="Public" value={data.loading ? '—' : publicCount} icon="network" accentColor={palette.info} hint="Tayang di marketplace" /><SummaryMetricCard label="Stok menipis" value={data.loading ? '—' : lowStockCount} icon="exclamationmark.triangle" accentColor={palette.warning} hint="Perlu diperiksa" /></View>
            <AppCard padding={10} radius={7} style={styles.filterCard}>
        <View style={styles.filterHeader}>
          <View style={[styles.filterIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'line.3.horizontal.decrease', android: 'filter_list', web: 'filter_list' }} size={16} tintColor={palette.primary} /></View>
          <View style={styles.filterCopy}><Text style={[styles.filterTitle, { color: tokens.foreground }]}>Filter Katalog</Text><Text style={[styles.filterCaption, { color: tokens.textSoft }]}>Cari dan filter produk</Text></View>
        </View>
        <View style={styles.typeFilterRow}>
          <View style={styles.typeTabs}><AppFilterTabs accessibilityLabel="Jenis produk" options={[{ value: 'SIMPLE', label: 'Produk Single' }, { value: 'VARIANT', label: 'Produk Varian' }]} value={productType} onValueChange={setProductType} /></View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Filter status produk${filter !== 'all' ? ', 1 aktif' : ''}`} onPress={() => { setDraftFilter(filter); setFilterOpen(true); }} style={[styles.moreFilter, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
            <SymbolView name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} size={17} tintColor={palette.primary} />
            {filter !== 'all' && <View style={[styles.filterBadge, { backgroundColor: palette.primary }]}><Text style={[styles.filterBadgeText, { color: palette.primaryForeground }]}>1</Text></View>}
          </Pressable>
        </View>
        <AppTextInput value={query} onChangeText={setQuery} placeholder="Cari nama, SKU, atau pindai barcode…" returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} trailing={<View style={styles.searchActions}>{query ? <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => setQuery('')} style={styles.searchAction}><Text style={[styles.clear, { color: tokens.textSoft }]}>×</Text></Pressable> : null}<Pressable accessibilityRole="button" accessibilityLabel="Pindai barcode untuk mencari produk" onPress={() => setBarcodeScannerOpen(true)} style={styles.searchAction}><SymbolView name={{ ios: 'barcode.viewfinder', android: 'document_scanner', web: 'document_scanner' }} size={17} tintColor={palette.primary} /></Pressable></View>} />
      </AppCard>
      {!!data.error && <AppCard padding={12} radius={7} tone="soft"><Text style={[styles.errorTitle, { color: palette.danger }]}>Produk gagal dimuat</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" style={styles.retry} onPress={() => void data.reload()} /></AppCard>}
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat katalog produk…</Text></View> : !data.error && <>
        <View style={styles.listHeader}><View style={[styles.listIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }} size={16} tintColor={palette.primary} /></View><View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>{listTitle}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Atur harga, stok, status, dan varian.</Text></View><Text style={[styles.count, { color: tokens.textSoft }]}>{visible.length}</Text></View>
        {visible.length ? <View style={styles.grid}>{columns.map((column, columnIndex) => <View key={columnIndex} style={styles.column}>{column.map((product) => <View key={product.id} style={{ opacity: savingId === product.id ? 0.55 : 1 }}><ProductManagementCard product={product} onOpen={() => router.push(`${scopePath}/${encodeURIComponent(product.id)}/preview` as any)} onEdit={() => openForm(product.id)} onVariants={() => router.push(`${scopePath}/${encodeURIComponent(product.id)}/variants` as any)} onToggle={() => confirmAction(product, 'active')} onPublish={() => confirmAction(product, 'publish')} onDelete={() => confirmDelete(product)} /></View>)}</View>)}</View> : <AppEmptyState style={styles.empty} icon={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} title={query ? 'Produk tidak ditemukan' : filter === 'all' ? (productType === 'SIMPLE' ? 'Belum ada produk single' : 'Belum ada produk varian') : `Tidak ada produk ${filter === 'active' ? 'aktif' : filter === 'public' ? 'public' : filter === 'draft' ? 'draft' : 'nonaktif'}`} description={query ? 'Ubah kata pencarian untuk melihat produk.' : filter === 'all' ? (productType === 'SIMPLE' ? 'Produk single yang ditambahkan akan muncul di katalog ini.' : 'Produk varian yang ditambahkan akan muncul di katalog ini.') : 'Coba pilih filter lain untuk melihat produk.'} />}
      </>}
    </ScrollView>
    <AppStickyActionCard style={styles.stickyCard}>
      <View style={styles.stickyPrompt}>
        <View style={[styles.stickyIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.stickyCopy}><Text numberOfLines={1} style={[styles.stickyTitle, { color: tokens.foreground }]}>Tambahkan produk</Text><Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>Lengkapi katalog usaha Anda</Text></View>
      </View>
      <AppButton accessibilityLabel="Tambah produk" size="small" onPress={() => openForm()} style={[styles.stickyButton, { alignSelf: 'center' }]}><View style={styles.addContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.addText, { color: palette.primaryForeground }]}>Tambah Produk</Text></View></AppButton>
    </AppStickyActionCard>
    <AppBottomSheet visible={filterOpen} onClose={() => setFilterOpen(false)} title="Filter produk" subtitle="Pilih status produk yang ingin ditampilkan." maxHeight="55%" contentContainerStyle={styles.filterSheetContent} stickyFooter={<View style={styles.sheetActions}><AppButton title="Reset" size="small" variant="outline" style={styles.sheetButton} onPress={() => setDraftFilter('all')} /><AppButton title="Terapkan" size="small" style={styles.sheetButton} onPress={() => { setFilter(draftFilter); setFilterOpen(false); }} /></View>}>
      <AppFilterTabs accessibilityLabel="Status produk" options={[{ value: 'all', label: 'Semua' }, { value: 'active', label: 'Aktif' }, { value: 'public', label: 'Public' }, { value: 'inactive', label: 'Nonaktif' }, { value: 'draft', label: 'Draft' }]} value={draftFilter} onValueChange={setDraftFilter} scrollable />
    </AppBottomSheet>
    <AppConfirmDialog visible={!!confirmation} title={confirmationDetails?.title ?? ''} description={confirmationDetails?.description ?? ''} confirmLabel={confirmationDetails?.confirmLabel} tone={confirmationDetails?.tone} icon={confirmationDetails?.icon} busy={!!confirmation && savingId === confirmation.product.id} onClose={() => setConfirmation(null)} onConfirm={() => void runConfirmedAction()} />
    <AppBarcodeScannerSheet visible={barcodeScannerOpen} onClose={() => setBarcodeScannerOpen(false)} onBarcodeScanned={(barcode) => { setQuery(barcode); setBarcodeScannerOpen(false); }} />
  </SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 8, paddingBottom: 14, gap: 10 }, refresh: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }, sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, eyebrow: { fontSize: 8, letterSpacing: 1, fontWeight: '900' }, heading: { marginTop: 2, fontSize: 14, fontWeight: '900' }, addContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, addText: { fontSize: 9, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, filterCard: { gap: 8 }, filterHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 1 }, filterIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, filterCopy: { flex: 1, minWidth: 0, gap: 2 }, filterTitle: { fontSize: 10, fontWeight: '800' }, filterCaption: { fontSize: 8, lineHeight: 12 }, typeFilterRow: { flexDirection: 'row', alignItems: 'center', gap: 7 }, typeTabs: { flex: 1, minWidth: 0 }, moreFilter: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 7 }, filterBadge: { position: 'absolute', top: -5, right: -5, minWidth: 15, height: 15, alignItems: 'center', justifyContent: 'center', borderRadius: 8, paddingHorizontal: 3 }, filterBadgeText: { fontSize: 8, fontWeight: '800' }, filterSheetContent: { paddingBottom: 18 }, sheetActions: { flexDirection: 'row', gap: 8, paddingBottom: 8 }, sheetButton: { flex: 1 }, searchActions: { flexDirection: 'row', alignItems: 'center', gap: 2 }, searchAction: { minWidth: 30, height: 30, alignItems: 'center', justifyContent: 'center' }, clear: { fontSize: 19, lineHeight: 20 }, listHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 1 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 10, fontWeight: '800' }, caption: { fontSize: 8, lineHeight: 13 }, count: { fontSize: 8, fontWeight: '700' }, grid: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, column: { flex: 1, minWidth: 0, gap: 8 }, loading: { minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 8 }, errorTitle: { fontSize: 11, fontWeight: '800' }, retry: { marginTop: 8 }, empty: { minHeight: 165, alignItems: 'center', justifyContent: 'center', gap: 7 }, emptyIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, emptyTitle: { fontSize: 11, fontWeight: '800' }, stickyCard: { gap: 8 }, stickyPrompt: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }, stickyIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 }, stickyButton: { minHeight: 38, paddingHorizontal: 10, borderRadius: 7 } });
