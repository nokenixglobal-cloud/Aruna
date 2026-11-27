import { useCallback } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { InventoryPageShell } from '../../components/InventoryPageShell';
import { StockInListFilters } from '../components/StockInListFilters';
import { StockInRecordCard } from '../components/StockInRecordCard';
import { useStockIn } from '../hooks/useStockIn';
import type { StockInMode } from '../types/stock-in.types';

type Props = { contextUuid: string; contextName: string; mode: StockInMode };

export function StockInScreen({ contextUuid, contextName, mode }: Props) {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const data = useStockIn(token, mode, contextUuid);

  useFocusEffect(useCallback(() => { void data.load(); }, [data.load]));

  const filtered = Boolean(data.search.trim() || data.warehouseId || data.reason || data.range !== '30d');
  const create = () => router.push(`/dashboard/${encodeURIComponent(contextUuid)}/inventory/stock-in/create` as any);

  return <InventoryPageShell contextUuid={contextUuid} contextName={contextName} title="Stock In" subtitle="Kelola penerimaan barang masuk ke inventory." back trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang Stock In" accessibilityState={{ disabled: data.loading || data.refreshing }} disabled={data.loading || data.refreshing} onPress={() => void data.refresh()} style={styles.headerRefresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={17} tintColor={palette.primary} /></Pressable>}>
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={data.refreshing} onRefresh={() => void data.refresh()} tintColor={palette.primary} />} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.metrics}>
          <SummaryMetricCard label="Total hasil" hint="Sesuai filter aktif" value={data.meta.total} icon="tray.and.arrow.down" accentColor={palette.primary} />
          <SummaryMetricCard label="Gudang" hint="Tersedia untuk scope ini" value={data.warehouses.length} icon="shippingbox" accentColor={palette.info} />
        </View>

        <StockInListFilters search={data.search} onSearchChange={data.setSearch} range={data.range} onRangeChange={data.setRange} warehouseId={data.warehouseId} onWarehouseChange={data.setWarehouseId} reason={data.reason} onReasonChange={data.setReason} warehouses={data.warehouses} loadingWarehouses={data.loadingWarehouses} onReset={data.resetFilters} />

        <View style={styles.sectionHeading}>
          <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.down.to.line', android: 'south', web: 'south' }} size={15} tintColor={palette.primary} /></View>
          <View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Riwayat penerimaan</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{data.meta.total} catatan · halaman {data.page} dari {Math.max(data.meta.totalPages, 1)}</Text></View>
        </View>

        {!!data.error && <AppCard padding={10} radius={8} tone="soft" style={styles.errorCard}><Text style={[styles.errorText, { color: palette.danger }]}>{data.error}</Text><AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void data.load()} /></AppCard>}
        {data.loading && data.records.length === 0
          ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Memuat riwayat Stock In…</Text></View>
          : data.records.length > 0
            ? <View style={styles.records}>{data.records.map((record, index) => <StockInRecordCard key={`${record.id}-${index}`} record={record} />)}</View>
            : !data.error && <AppEmptyState icon={{ ios: 'tray', android: 'move_to_inbox', web: 'move_to_inbox' }} title={filtered ? 'Tidak ada catatan yang cocok' : 'Belum ada penerimaan'} description={filtered ? 'Coba sesuaikan kata pencarian atau filter.' : 'Catat penerimaan barang pertama untuk memperbarui inventory.'} />}

        {!data.loading && data.meta.totalPages > 1 && <AppCard padding={9} radius={8} style={styles.pagination}>
          <Text style={[styles.pageText, { color: tokens.textSoft }]}>Halaman {data.page} / {data.meta.totalPages}</Text>
          <View style={styles.pageActions}><AppButton title="Sebelumnya" size="small" variant="outline" disabled={data.page <= 1} onPress={() => data.setPage(data.page - 1)} /><AppButton title="Berikutnya" size="small" variant="outline" disabled={data.page >= data.meta.totalPages} onPress={() => data.setPage(data.page + 1)} /></View>
        </AppCard>}
      </ScrollView>
      <AppStickyActionCard style={styles.sticky}>
        <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Kelola Stock In</Text><Text numberOfLines={1} style={[styles.stickyCaption, { color: tokens.textSoft }]}>Catat barang masuk ke gudang.</Text></View>
        <AppButton size="small" disabled={data.loading} onPress={create} style={styles.createButton}><View style={styles.createLabel}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.createText, { color: palette.primaryForeground }]}>Buat Stock In</Text></View></AppButton>
      </AppStickyActionCard>
    </View>
  </InventoryPageShell>;
}

const styles = StyleSheet.create({ page: { flex: 1 }, content: { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 12, gap: 9 }, metrics: { flexDirection: 'row', gap: 7 }, headerRefresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }, sectionIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 11, fontWeight: '900' }, sectionCaption: { fontSize: 8, lineHeight: 11 }, errorCard: { gap: 7 }, errorText: { fontSize: 9, lineHeight: 13 }, loading: { minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 8 }, loadingText: { fontSize: 9 }, records: { gap: 7 }, pagination: { gap: 8 }, pageText: { fontSize: 8, fontWeight: '700', textAlign: 'center' }, pageActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 }, sticky: { gap: 8, paddingHorizontal: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, stickyCaption: { fontSize: 7, lineHeight: 10 }, createButton: { minHeight: 37, paddingHorizontal: 9, borderRadius: 7 }, createLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 }, createText: { fontSize: 9, fontWeight: '800' } });
