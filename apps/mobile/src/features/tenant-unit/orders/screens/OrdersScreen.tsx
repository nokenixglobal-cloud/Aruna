//====================================================================
//apps\mobile\src\features\tenant-unit\orders\screens\OrdersScreen.tsx
//====================================================================
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppFilterTabs } from '@/components/ui/buttons/AppFilterTabs';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useOrders } from '../hooks/useOrders';
import { ORDER_PERIODS } from '../utils/order.utils';
import type { Order, OrderMode, OrderPeriod } from '../types/order.types';
import { OrderRecordCard } from '../components/OrderRecordCard';
import { OrderDetailSheet } from '../components/OrderDetailSheet';

type Props = { contextUuid: string; mode: OrderMode; contextName?: string };
const STATUS_OPTIONS = [
  { label: 'Semua status', value: '' }, { label: 'Draft', value: 'draft' }, { label: 'Menunggu pembayaran', value: 'waiting_payment' },
  { label: 'Diproses', value: 'process' }, { label: 'Selesai', value: 'done' }, { label: 'Dibatalkan', value: 'cancel' },
];
const PAYMENT_OPTIONS = [
  { label: 'Semua pembayaran', value: '' }, { label: 'Belum bayar', value: 'unpaid' }, { label: 'Sebagian', value: 'partial' }, { label: 'Lunas', value: 'paid' },
];
const PRODUCTION_OPTIONS = [
  { label: 'Semua produksi', value: '' }, { label: 'Antrian', value: 'queue' }, { label: 'Pending', value: 'pending' }, { label: 'Diproses', value: 'process' }, { label: 'Selesai', value: 'done' },
];

export function OrdersScreen({ contextUuid, mode, contextName = '' }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useOrders(token, mode, contextUuid);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const appliedFilters = Number(Boolean(data.filters.status)) + Number(Boolean(data.filters.paymentStatus)) + Number(Boolean(data.filters.productionStatus)) + Number(data.filters.period === 'CUSTOM' && Boolean(data.filters.startDate || data.filters.endDate));
  const createOrder = () => router.push(`/dashboard/${encodeURIComponent(contextUuid)}/pesanan/create` as any);
  const sendToCashier = (order: Order) => Alert.alert('Kirim pesanan ke kasir?', `Pesanan ${order.order_number} akan diteruskan ke kasir.`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Kirim', onPress: () => { void data.sendToCashier(order.id).then((success) => { if (success) setSelectedOrder(null); }); } },
  ]);
  const removeOrder = (order: Order) => {
    void data.remove(order.id).then((success) => { if (success) setSelectedOrder(null); });
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Pesanan" subtitle={<><Text style={{ fontSize: 8 }}>Kelola Pesanan </Text><Text style={{ color: tokens.foreground, fontWeight: '800' }}>{contextName.trim() || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha')}</Text></>} onBack={() => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang pesanan" onPress={() => void data.reload()} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeading}>
        <View style={styles.headingCopy}><Text style={[styles.eyebrow, { color: palette.primary }]}>RINGKASAN PERIODE</Text><Text style={[styles.heading, { color: tokens.foreground }]}>Informasi pesanan</Text></View>
        <Text style={[styles.count, { color: tokens.textSoft }]}>{data.filtered.length} tampil</Text>
      </View>

      <View style={styles.metrics}>
        <SummaryMetricCard label="Total pesanan" value={data.loading ? '—' : data.summary.total} icon="doc.text" accentColor={palette.primary} hint="Periode terpilih" />
        <SummaryMetricCard label="Draft" value={data.loading ? '—' : data.summary.draft} icon="clock" accentColor={palette.warning} hint="Belum ke kasir" />
        <SummaryMetricCard label="Belum lunas" value={data.loading ? '—' : data.summary.unpaid} icon="creditcard" accentColor={palette.warning} hint="Bayar sebagian / belum" />
        <SummaryMetricCard label="Dalam proses" value={data.loading ? '—' : data.summary.processing} icon="layers" accentColor={palette.primary} hint="Antrian produksi" />
        <SummaryMetricCard label="Selesai" value={data.loading ? '—' : data.summary.completed} icon="checkmark.circle" accentColor={palette.success} hint="Pesanan selesai" />
        <SummaryMetricCard label="Dibatalkan" value={data.loading ? '—' : data.summary.cancelled} icon="xmark.circle" accentColor={palette.danger} hint="Pesanan batal" />
      </View>

      <AppCard padding={10} radius={7} style={styles.filtersCard}>
        <View style={styles.filterTitleRow}>
          <View><Text style={[styles.filterTitle, { color: tokens.foreground }]}>Filter pesanan</Text><Text style={[styles.filterCaption, { color: tokens.textSoft }]}>Ringkasan dan daftar mengikuti periode.</Text></View>
        <Pressable accessibilityRole="button" onPress={() => { data.setFilters({ search: '', status: '', paymentStatus: '', productionStatus: '', period: 'THIS_MONTH', startDate: '', endDate: '' }); }} style={styles.reset}><SymbolView name={{ ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' }} size={13} tintColor={tokens.textSoft} /><Text style={[styles.resetText, { color: tokens.textSoft }]}>Reset</Text></Pressable>
        </View>
        <AppFilterTabs accessibilityLabel="Periode pesanan" options={ORDER_PERIODS} value={data.filters.period} onValueChange={(period) => data.setFilters((current) => ({ ...current, period, startDate: '', endDate: '' }))} />
        <AppTextInput value={data.filters.search} onChangeText={(search) => data.setFilters((current) => ({ ...current, search }))} placeholder="Cari kode order, customer, PIC..." returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} trailing={!!data.filters.search ? <Pressable accessibilityLabel="Hapus pencarian" onPress={() => data.setFilters((current) => ({ ...current, search: '' }))}><Text style={[styles.clear, { color: tokens.textSoft }]}>×</Text></Pressable> : undefined} />
        <View style={styles.filterSelectRow}>
          <View style={styles.select}><AppSearchableSelect placeholder="Status" searchPlaceholder="Cari status..." options={STATUS_OPTIONS} value={data.filters.status} onValueChange={(status) => data.setFilters((current) => ({ ...current, status }))} /></View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Filter lanjutan${appliedFilters ? `, ${appliedFilters} aktif` : ''}`} onPress={() => setFilterOpen(true)} style={[styles.moreFilter, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} size={16} tintColor={palette.primary} />{!!appliedFilters && <View style={[styles.filterBadge, { backgroundColor: palette.primary }]}><Text style={[styles.filterBadgeText, { color: palette.primaryForeground }]}>{appliedFilters}</Text></View>}</Pressable>
        </View>
      </AppCard>

      <View style={styles.listHeading}><View><Text style={[styles.listTitle, { color: tokens.foreground }]}>Daftar pesanan</Text><Text style={[styles.listCaption, { color: tokens.textSoft }]}>{contextName || 'Semua data pada konteks ini'}</Text></View></View>

      {!!data.error && <AppCard padding={11} radius={7} tone="soft" style={styles.errorCard}><Text style={[styles.errorTitle, { color: palette.danger }]}>Pesanan belum dapat dimuat</Text><Text style={[styles.errorText, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>}

      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Memuat pesanan…</Text></View>
        : data.filtered.length ? <View style={styles.records}>{data.filtered.map((order) => <OrderRecordCard key={order.id} order={order} onPress={() => setSelectedOrder(order)} />)}</View>
          : <AppEmptyState style={styles.empty} icon={{ ios: 'tray', android: 'inbox', web: 'inbox' }} title={data.orders.length ? 'Tidak ada pesanan yang cocok' : 'Belum ada pesanan'} description={data.orders.length ? 'Coba ubah periode atau filter pencarian.' : 'Pesanan baru dan draft yang Anda buat akan muncul di sini.'} />}
    </ScrollView>

    <AppStickyActionCard style={styles.stickyCard}>
      <View style={styles.stickyPrompt}>
        <View style={[styles.stickyIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'cart.badge.plus', android: 'add_shopping_cart', web: 'add_shopping_cart' }} size={16} tintColor={palette.primary} /></View>
        <View style={styles.stickyCopy}><Text numberOfLines={1} style={[styles.stickyTitle, { color: tokens.foreground }]}>Pesanan baru?</Text><Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>Pilih customer dan produk</Text></View>
      </View>
      <AppButton accessibilityLabel="Tambah pesanan" size="small" onPress={createOrder} style={[styles.stickyButton, { alignSelf: 'center' }]}><View style={styles.newButton}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={15} tintColor={palette.primaryForeground} /><Text style={[styles.newButtonText, { color: palette.primaryForeground }]}>Pesanan Baru</Text></View></AppButton>
    </AppStickyActionCard>

    <AppBottomFilters visible={filterOpen} onClose={() => setFilterOpen(false)} paymentValue={data.filters.paymentStatus} productionValue={data.filters.productionStatus} startDate={data.filters.startDate ?? ''} endDate={data.filters.endDate ?? ''} onPaymentChange={(paymentStatus) => data.setFilters((current) => ({ ...current, paymentStatus }))} onProductionChange={(productionStatus) => data.setFilters((current) => ({ ...current, productionStatus }))} onStartDateChange={(startDate) => data.setFilters((current) => ({ ...current, period: 'CUSTOM', startDate }))} onEndDateChange={(endDate) => data.setFilters((current) => ({ ...current, period: 'CUSTOM', endDate }))} />
    <OrderDetailSheet order={selectedOrder} busy={data.busyId === selectedOrder?.id} onClose={() => setSelectedOrder(null)} onSend={sendToCashier} onDelete={removeOrder} />
  </SafeAreaView>;
}

function AppBottomFilters({ visible, onClose, paymentValue, productionValue, startDate, endDate, onPaymentChange, onProductionChange, onStartDateChange, onEndDateChange }: { visible: boolean; onClose: () => void; paymentValue: string; productionValue: string; startDate: string; endDate: string; onPaymentChange: (value: string) => void; onProductionChange: (value: string) => void; onStartDateChange: (value: string) => void; onEndDateChange: (value: string) => void }) {
  const { tokens } = useTheme();
  return <AppBottomSheet visible={visible} onClose={onClose} title="Filter lanjutan" subtitle="Saring menurut pembayaran, produksi, dan tanggal." maxHeight="80%" scrollable sheetStyle={styles.filterSheet}>
    <View style={styles.sheetFilters}>
      <ChoiceGroup title="Status pembayaran" options={PAYMENT_OPTIONS} value={paymentValue} onChange={onPaymentChange} />
      <ChoiceGroup title="Status produksi" options={PRODUCTION_OPTIONS} value={productionValue} onChange={onProductionChange} />
      <View style={styles.dateFilterGroup}><Text style={[styles.choiceTitle, { color: tokens.foreground }]}>Rentang tanggal pesanan</Text><View style={styles.dateFilterRow}><View style={styles.dateFilterField}><AppDatePicker label="Dari tanggal" value={startDate} maxDate={endDate} onChange={onStartDateChange} placeholder="Pilih tanggal" /></View><View style={styles.dateFilterField}><AppDatePicker label="Sampai tanggal" value={endDate} minDate={startDate} onChange={onEndDateChange} placeholder="Pilih tanggal" /></View></View></View>
      <AppButton title="Terapkan filter" fullWidth onPress={onClose} />
    </View>
  </AppBottomSheet>;
}

function ChoiceGroup({ title, options, value, onChange }: { title: string; options: { label: string; value: string }[]; value: string; onChange: (value: string) => void }) {
  const { palette, tokens } = useTheme();
  return <View style={styles.choiceGroup}><Text style={[styles.choiceTitle, { color: tokens.foreground }]}>{title}</Text><View style={styles.choices}>{options.map((option) => {
    const active = option.value === value;
    return <Pressable key={option.value || 'all'} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onChange(option.value)} style={[styles.choice, { borderColor: active ? palette.primary : tokens.borderSoft, backgroundColor: active ? tokens.primarySoft : tokens.card }]}><Text style={[styles.choiceText, { color: active ? palette.primary : tokens.textSoft }]}>{option.label}</Text></Pressable>;
  })}</View></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 18, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }, headingCopy: { gap: 2 }, eyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.2 }, heading: { fontSize: 14, fontWeight: '900' }, count: { fontSize: 8, fontWeight: '600', paddingBottom: 2 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, filtersCard: { gap: 8 }, filterTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, filterTitle: { fontSize: 10, fontWeight: '800' }, filterCaption: { fontSize: 8, marginTop: 2 }, reset: { flexDirection: 'row', alignItems: 'center', gap: 3, padding: 5 }, resetText: { fontSize: 8, fontWeight: '700' }, clear: { fontSize: 19, lineHeight: 20 }, filterSelectRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, select: { flex: 1, minWidth: 0 }, moreFilter: { width: 40, height: 40, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }, filterBadge: { position: 'absolute', top: -4, right: -4, minWidth: 15, height: 15, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, filterBadgeText: { fontSize: 8, fontWeight: '900' }, listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7, marginTop: 1 }, listTitle: { fontSize: 12, fontWeight: '900' }, listCaption: { fontSize: 8, marginTop: 2 }, newButton: { flexDirection: 'row', alignItems: 'center', gap: 4 }, newButtonText: { fontSize: 9, fontWeight: '800' }, records: { gap: 7 }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 }, loadingText: { fontSize: 9, lineHeight: 14, fontWeight: '600' }, empty: { minHeight: 190, alignItems: 'center', justifyContent: 'center', gap: 8 }, emptyIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, errorCard: { gap: 6 }, errorTitle: { fontSize: 10, fontWeight: '800' }, errorText: { fontSize: 9, lineHeight: 14 }, filterSheet: { paddingHorizontal: 13, borderTopLeftRadius: 16, borderTopRightRadius: 16 }, sheetFilters: { gap: 12 }, choiceGroup: { gap: 6 }, choiceTitle: { fontSize: 10, fontWeight: '800' }, dateFilterGroup: { gap: 6 }, dateFilterRow: { flexDirection: 'row', gap: 6 }, dateFilterField: { flex: 1, minWidth: 0 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 }, choice: { minHeight: 29, justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 6, paddingHorizontal: 9 }, choiceText: { fontSize: 8, fontWeight: '700' }, stickyCard: { gap: 8 }, stickyPrompt: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }, stickyIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 }, stickyButton: { minHeight: 38, paddingHorizontal: 10, borderRadius: 7 },
});
