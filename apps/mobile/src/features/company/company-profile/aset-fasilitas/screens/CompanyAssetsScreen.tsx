//===============================================================================================
//apps\mobile\src\features\company\company-profile\aset-fasilitas\screens\CompanyAssetsScreen.tsx
//===============================================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { fetchCompanyAssets } from '../services/company-assets.service';
import type { CompanyAsset } from '../types/company-asset.types';
import { router } from 'expo-router';

export function CompanyAssetsScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [assets, setAssets] = useState<CompanyAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const load = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try { setAssets(await fetchCompanyAssets(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Aset perusahaan gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void load(); }, [load]);
  const grouped = useMemo(() => assets.reduce<Record<string, CompanyAsset[]>>((map, asset) => { const label = asset.kategori?.name || 'Lainnya'; (map[label] ??= []).push(asset); return map; }, {}), [assets]);
  const active = assets.filter((asset) => asset.status?.name === 'Aktif').length;
  const totalValue = assets.reduce((sum, asset) => sum + Number(asset.nilai_perolehan || 0), 0);
  const back = () => router.replace('/dashboard/company/company-profile' as any);
  return <CompanyProfilePageFrame title="Aset & Fasilitas" subtitle="Ringkasan aset perusahaan" onBack={back} onRefresh={() => void load(true)} refreshing={refreshing}>
    {loading && assets.length === 0 ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat aset perusahaan…</Text></View> : <>
      {!!error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{error}</Text></AppCard>}
      <View style={styles.metrics}><SummaryMetricCard label="Total aset" value={assets.length} icon="shippingbox" accentColor={palette.primary} /><SummaryMetricCard label="Nilai perolehan" value={money(totalValue)} icon="wallet" accentColor={palette.info} /><SummaryMetricCard label="Aktif" value={active} icon="checkmark.circle" accentColor={palette.success} /><SummaryMetricCard label="Nonaktif" value={assets.length - active} icon="xmark.circle" accentColor={palette.warning} /></View>
      {assets.length === 0 && !error ? <AppEmptyState icon={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} title="Belum ada aset tercatat" description="Aset dan fasilitas perusahaan akan muncul di sini setelah terdaftar." /> : Object.entries(grouped).map(([category, rows]) => {
        const isOpen = expanded[category] ?? true;
        return <AppCard key={category} padding={0} radius={9} style={styles.categoryCard}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => setExpanded((current) => ({ ...current, [category]: !isOpen }))} style={styles.categoryHeader}>
            <View style={[styles.categoryIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }} size={15} tintColor={palette.primary} /></View>
            <View style={styles.categoryCopy}><Text style={[styles.categoryTitle, { color: tokens.foreground }]}>{category}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{rows.length} aset · {money(rows.reduce((sum, row) => sum + Number(row.nilai_perolehan || 0), 0))}</Text></View>
            <SymbolView name={{ ios: isOpen ? 'chevron.up' : 'chevron.down', android: isOpen ? 'expand_less' : 'expand_more', web: isOpen ? 'expand_less' : 'expand_more' }} size={17} tintColor={tokens.textSoft} />
          </Pressable>
          {isOpen && <View style={styles.assets}>{rows.map((asset) => <AssetRow key={String(asset.id)} asset={asset} />)}</View>}
        </AppCard>;
      })}
    </>}
  </CompanyProfilePageFrame>;
}

function AssetRow({ asset }: { asset: CompanyAsset }) {
  const { palette, tokens } = useTheme();
  const status = asset.status?.name || 'Belum ditentukan';
  return <View style={[styles.assetRow, { borderTopColor: tokens.borderSoft }]}>
    <View style={[styles.assetIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'shippingbox', android: 'inventory_2', web: 'inventory_2' }} size={14} tintColor={palette.primary} /></View>
    <View style={styles.assetCopy}><Text numberOfLines={1} style={[styles.assetName, { color: tokens.foreground }]}>{asset.nama_aset || 'Aset perusahaan'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{asset.location || 'Lokasi belum diisi'}</Text></View>
    <View style={styles.assetRight}><Text style={[styles.assetValue, { color: tokens.foreground }]}>{money(Number(asset.nilai_perolehan || 0))}</Text><Text style={[styles.assetStatus, { color: status.toLowerCase() === 'aktif' ? palette.success : tokens.textSoft }]}>{status}</Text></View>
  </View>;
}

function money(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0); }
const styles = StyleSheet.create({ loading: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, categoryCard: { overflow: 'hidden' }, categoryHeader: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11 }, categoryIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, categoryCopy: { flex: 1, minWidth: 0, gap: 2 }, categoryTitle: { fontSize: 10, fontWeight: '900' }, assets: { paddingHorizontal: 10 }, assetRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 8 }, assetIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, assetCopy: { flex: 1, minWidth: 0, gap: 3 }, assetName: { fontSize: 9, fontWeight: '800' }, assetRight: { alignItems: 'flex-end', gap: 3 }, assetValue: { fontSize: 8, fontWeight: '800' }, assetStatus: { fontSize: 7, fontWeight: '700' } });
