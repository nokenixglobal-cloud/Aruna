//===========================================================================================
//apps\mobile\src\features\tenant-unit\marketplace-orders\screens\MarketplaceOrdersScreen.tsx
//===========================================================================================
import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { useMarketplaceOrders } from '../hooks/useMarketplaceOrders';
import { MARKETPLACE_ORDER_PERIODS, MARKETPLACE_ORDER_STAGES } from '../utils/marketplace-order.utils';
import type { MarketplaceOrder, MarketplaceOrderMode, MarketplaceOrderPeriod, MarketplaceOrderStage } from '../types/marketplace-order.types';
import { MarketplaceOrderCard } from '../components/MarketplaceOrderCard';
import { MarketplaceOrderDetailSheet } from '../components/MarketplaceOrderDetailSheet';

const STAGE_OPTIONS = [{ label: 'Semua status', value: '' }, ...MARKETPLACE_ORDER_STAGES.map((stage) => ({ label: stage.label, value: stage.value }))];

export function MarketplaceOrdersScreen({ contextUuid, mode, contextName = '' }: { contextUuid: string; mode: MarketplaceOrderMode; contextName?: string }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useMarketplaceOrders(token, mode, contextUuid);
  const [selected, setSelected] = useState<MarketplaceOrder | null>(null);
  const patchFilter = (patch: Partial<typeof data.filter>) => data.setFilter((current) => ({ ...current, ...patch }));
  const reset = () => data.setFilter({ search: '', stage: '', period: 'THIS_MONTH', dateFrom: '', dateTo: '' });
  const selectOrder = (order: MarketplaceOrder) => { setSelected(order); };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title="Pesanan Marketplace" subtitle={`${contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha')} · Pesanan pembeli`} onBack={() => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang pesanan" onPress={() => void data.reload()} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.reload()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={styles.sectionHeading}><View><Text style={[styles.eyebrow, { color: palette.primary }]}>RINGKASAN PERIODE</Text><Text style={[styles.heading, { color: tokens.foreground }]}>Informasi pesanan</Text></View><Text style={[styles.count, { color: tokens.textSoft }]}>{data.orders.length} tampil</Text></View>
      <View style={styles.metrics}>
        <SummaryMetricCard label="Total pesanan" value={data.loading ? '—' : data.summary.total} icon="doc.text" accentColor={palette.primary} hint="Periode terpilih" />
        <SummaryMetricCard label="Menunggu bayar" value={data.loading ? '—' : data.summary.waitingPayment} icon="clock" accentColor={palette.warning} hint="Perlu ditindaklanjuti" />
        <SummaryMetricCard label="Sudah dibayar" value={data.loading ? '—' : data.summary.paid} icon="creditcard" accentColor={palette.success} hint="Siap diproses" />
        <SummaryMetricCard label="Sedang diproses" value={data.loading ? '—' : data.summary.processing} icon="layers" accentColor={palette.primary} hint="Pesanan berjalan" />
        <SummaryMetricCard label="Selesai" value={data.loading ? '—' : data.summary.completed} icon="checkmark.circle" accentColor={palette.success} hint="Berhasil diselesaikan" />
        <SummaryMetricCard label="Dibatalkan" value={data.loading ? '—' : data.summary.cancelled} icon="xmark.circle" accentColor={palette.danger} hint="Batal atau ditolak" />
      </View>

      <AppCard padding={10} radius={7} style={styles.filterCard}>
        <View style={styles.filterHeading}><View><Text style={[styles.filterTitle, { color: tokens.foreground }]}>Cari dan filter pesanan</Text><Text style={[styles.filterCaption, { color: tokens.textSoft }]}>Ringkasan mengikuti periode yang dipilih.</Text></View><Pressable accessibilityRole="button" onPress={reset} style={styles.reset}><SymbolView name={{ ios: 'arrow.counterclockwise', android: 'restart_alt', web: 'restart_alt' }} size={13} tintColor={tokens.textSoft} /><Text style={[styles.resetText, { color: tokens.textSoft }]}>Atur ulang</Text></Pressable></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.periods}>{MARKETPLACE_ORDER_PERIODS.map((period) => {
          const active = data.filter.period === period.value;
          return <Pressable key={period.value} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => patchFilter({ period: period.value as MarketplaceOrderPeriod })} style={[styles.period, { borderColor: active ? palette.primary : tokens.borderSoft, backgroundColor: active ? palette.primary : tokens.card }]}><Text style={[styles.periodText, { color: active ? palette.primaryForeground : tokens.textSoft }]}>{period.label}</Text></Pressable>;
        })}</ScrollView>
        {data.filter.period === 'CUSTOM' && <View style={styles.dateFields}><View style={styles.dateField}><AppTextInput label="Dari tanggal" value={data.filter.dateFrom} onChangeText={(dateFrom) => patchFilter({ dateFrom })} placeholder="YYYY-MM-DD" autoCapitalize="none" /></View><View style={styles.dateField}><AppTextInput label="Sampai tanggal" value={data.filter.dateTo} onChangeText={(dateTo) => patchFilter({ dateTo })} placeholder="YYYY-MM-DD" autoCapitalize="none" /></View></View>}
        <View style={styles.searchRow}><View style={styles.search}><AppTextInput value={data.filter.search} onChangeText={(search) => patchFilter({ search })} placeholder="Cari nomor pesanan atau pelanggan" returnKeyType="search" density="compact" leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} trailing={data.filter.search ? <Pressable accessibilityLabel="Hapus pencarian" onPress={() => patchFilter({ search: '' })}><Text style={[styles.clear, { color: tokens.textSoft }]}>×</Text></Pressable> : undefined} /></View><View style={styles.stageSelect}><AppSearchableSelect placeholder="Semua status" searchPlaceholder="Cari status..." options={STAGE_OPTIONS} value={data.filter.stage} onValueChange={(stage) => patchFilter({ stage: stage as MarketplaceOrderStage | '' })} /></View></View>
      </AppCard>

      <View style={styles.listHeader}><View style={styles.listIcon}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={16} tintColor={palette.primary} /></View><View style={styles.listCopy}><Text style={[styles.listTitle, { color: tokens.foreground }]}>Pesanan dari Marketplace</Text><Text numberOfLines={1} style={[styles.listSubtitle, { color: tokens.textSoft }]}>{contextName || 'Semua pesanan pembeli'}</Text></View><Text style={[styles.listCount, { color: tokens.textSoft }]}>{data.loading ? '…' : `${data.orders.length}/${data.summary.total}`}</Text></View>

      {data.loading ? <View style={styles.loading}>{[0, 1, 2].map((key) => <AppCard key={key} padding={10} radius={7} style={styles.skeleton}><View style={[styles.skeletonIcon, { backgroundColor: tokens.surfaceSoft }]} /><View style={styles.skeletonCopy}><View style={[styles.skeletonLine, { backgroundColor: tokens.surfaceSoft }]} /><View style={[styles.skeletonLineShort, { backgroundColor: tokens.surfaceSoft }]} /></View></AppCard>)}</View>
        : data.error ? <AppCard padding={16} radius={8} style={styles.empty}><Text style={[styles.emptyTitle, { color: palette.danger }]}>Pesanan gagal dimuat</Text><Text style={[styles.emptyText, { color: tokens.textSoft }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.reload()} /></AppCard>
          : data.orders.length ? <View style={styles.records}>{data.orders.map((order) => <MarketplaceOrderCard key={order.id} order={order} onPress={() => selectOrder(order)} />)}</View>
            : <AppCard padding={18} radius={8} style={styles.empty}><View style={[styles.emptyIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }} size={22} tintColor={palette.primary} /></View><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>{data.filter.period === 'CUSTOM' && !data.filter.dateFrom && !data.filter.dateTo ? 'Pilih rentang tanggal' : 'Pesanan tidak ditemukan'}</Text><Text style={[styles.emptyText, { color: tokens.textSoft }]}>{data.filter.period === 'CUSTOM' && !data.filter.dateFrom && !data.filter.dateTo ? 'Isi tanggal awal atau akhir untuk melihat pesanan.' : 'Ubah periode atau kata pencarian untuk melihat pesanan lain.'}</Text></AppCard>}
    </ScrollView>
    <MarketplaceOrderDetailSheet order={selected} onClose={() => setSelected(null)} />
    <MarketplaceFooter area="dashboard" isLoggedIn user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/(buyer)/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 9, paddingTop: 10, paddingBottom: 18, gap: 10 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }, eyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1.1 }, heading: { marginTop: 2, fontSize: 14, fontWeight: '900' }, count: { fontSize: 8, paddingBottom: 2 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, filterCard: { gap: 8 }, filterHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }, filterTitle: { fontSize: 10, fontWeight: '800' }, filterCaption: { marginTop: 2, fontSize: 8 }, reset: { flexDirection: 'row', alignItems: 'center', gap: 3, padding: 5 }, resetText: { fontSize: 8, fontWeight: '700' }, periods: { flexDirection: 'row', gap: 5 }, period: { minHeight: 29, justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 6, paddingHorizontal: 8 }, periodText: { fontSize: 8, fontWeight: '800' }, dateFields: { flexDirection: 'row', gap: 6 }, dateField: { flex: 1, minWidth: 0 }, searchRow: { flexDirection: 'row', alignItems: 'center', gap: 6 }, search: { flex: 1.2, minWidth: 0 }, stageSelect: { flex: 0.8, minWidth: 0 }, clear: { fontSize: 19, lineHeight: 20 }, listHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 1 }, listIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7, backgroundColor: 'rgba(20,120,170,0.10)' }, listCopy: { flex: 1, minWidth: 0, gap: 2 }, listTitle: { fontSize: 10, fontWeight: '800' }, listSubtitle: { fontSize: 8 }, listCount: { fontSize: 8, fontWeight: '700' }, loading: { gap: 7 }, skeleton: { flexDirection: 'row', alignItems: 'center', gap: 9 }, skeletonIcon: { width: 34, height: 34, borderRadius: 7 }, skeletonCopy: { flex: 1, gap: 6 }, skeletonLine: { width: '66%', height: 8, borderRadius: 5 }, skeletonLineShort: { width: '40%', height: 6, borderRadius: 5 }, records: { gap: 7 }, empty: { minHeight: 170, alignItems: 'center', justifyContent: 'center', gap: 7 }, emptyIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, emptyTitle: { fontSize: 11, fontWeight: '800' }, emptyText: { fontSize: 9, lineHeight: 14, textAlign: 'center' } });
