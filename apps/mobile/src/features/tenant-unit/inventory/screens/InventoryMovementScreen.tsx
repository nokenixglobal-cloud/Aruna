//==================================================================================
//apps\mobile\src\features\tenant-unit\inventory\screens\InventoryMovementScreen.tsx
//==================================================================================
import { useCallback, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { InventoryMovementCard } from '../components/InventoryMovementCard';
import { InventoryPageShell } from '../components/InventoryPageShell';
import { getMovementRecords } from '../services/inventory.service';
import type { InventoryArea, InventoryMode, InventoryMovement } from '../types/inventory.types';

const labels: Record<InventoryArea, { title: string; description: string }> = { 'stock-in': { title: 'Stok masuk', description: 'Penerimaan barang, retur, dan penyesuaian persediaan.' }, 'stock-out': { title: 'Stok keluar', description: 'Barang keluar dari gudang dan koreksi persediaan.' }, 'stock-history': { title: 'Riwayat stok', description: 'Telusuri semua pergerakan persediaan.' } };

export function InventoryMovementScreen({ contextUuid, contextName, mode, area }: { contextUuid: string; contextName: string; mode: InventoryMode; area: InventoryArea }) {
  const { token } = useAuth(); const { palette, tokens } = useTheme();
  const [rows, setRows] = useState<InventoryMovement[]>([]); const [search, setSearch] = useState(''); const [loading, setLoading] = useState(true); const [refreshing, setRefreshing] = useState(false); const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => { if (!token) return; refresh ? setRefreshing(true) : setLoading(true); setError(''); try { setRows(await getMovementRecords(token, mode, contextUuid, area, search)); } catch (e) { setError(e instanceof Error ? e.message : 'Riwayat belum dapat dimuat.'); } finally { setLoading(false); setRefreshing(false); } }, [token, mode, contextUuid, area, search]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const title = labels[area].title;
  return <InventoryPageShell contextUuid={contextUuid} contextName={contextName} title={title} subtitle={labels[area].description} back trailing={area !== 'stock-history' ? <AppButton title="Tambah" size="small" onPress={() => router.push(`/dashboard/${encodeURIComponent(contextUuid)}/inventory/${area}/create` as any)} /> : undefined}>
    <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={palette.primary} />}>
      <AppCard padding={9} radius={8}><AppTextInput value={search} onChangeText={setSearch} placeholder="Cari produk, gudang, atau referensi" density="compact" returnKeyType="search" /></AppCard>
      {!!error && <AppCard padding={11} radius={7} style={styles.errorCard}><Text style={[styles.error, { color: palette.danger }]}>{error}</Text><AppButton title="Coba lagi" size="small" onPress={() => void load()} /></AppCard>}
      {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.hint, { color: tokens.textSoft }]}>Memuat pergerakan stok…</Text></View> : rows.length ? <View style={styles.records}>{rows.map((row) => <InventoryMovementCard key={row.id} item={row} />)}</View> : <AppCard padding={18} radius={8} style={styles.empty}><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>Belum ada catatan</Text><Text style={[styles.hint, { color: tokens.textSoft }]}>{search ? 'Coba kata pencarian yang berbeda.' : 'Transaksi inventory akan muncul di sini setelah dicatat.'}</Text></AppCard>}
    </ScrollView>
  </InventoryPageShell>;
}
const styles = StyleSheet.create({ content: { padding: 11, gap: 8, paddingBottom: 18 }, errorCard: { gap: 7 }, error: { fontSize: 9 }, records: { gap: 6 }, loading: { minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 8 }, hint: { fontSize: 9, lineHeight: 14 }, empty: { minHeight: 160, alignItems: 'center', justifyContent: 'center', gap: 5 }, emptyTitle: { fontSize: 12, fontWeight: '800' } });
