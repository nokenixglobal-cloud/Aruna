//============================================================================================
//apps\mobile\src\features\company\company-profile\struktur\screens\CompanyStructureScreen.tsx
//============================================================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { fetchCompanyStructure } from '../services/company-structure.service';
import type { CompanyPosition } from '../types/company-position.types';

export function CompanyStructureScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [positions, setPositions] = useState<CompanyPosition[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try { const result = await fetchCompanyStructure(token); setPositions(result.positions); setUnits(result.units); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Struktur organisasi gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void load(); }, [load]);
  const grouped = useMemo(() => positions.reduce<Record<string, CompanyPosition[]>>((map, row) => { const key = row.unit_usaha?.trim() || 'PUSAT'; (map[key] ??= []).push(row); return map; }, {}), [positions]);
  const assigned = positions.filter((row) => row.nama_karyawan?.trim()).length;
  const highest = positions.reduce((max, row) => Math.max(max, Number(row.jabatan?.level || 0)), 0);
  const back = () => router.replace('/dashboard/company/company-profile' as any);
  return <CompanyProfilePageFrame title="Struktur Organisasi" subtitle="Posisi dan penanggung jawab perusahaan" onBack={back} onRefresh={() => void load(true)} refreshing={refreshing}>
    {loading && positions.length === 0 ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat struktur organisasi…</Text></View> : <>
      {!!error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{error}</Text></AppCard>}
      <View style={styles.metrics}><SummaryMetricCard label="Posisi" value={positions.length} icon="network" accentColor={palette.primary} /><SummaryMetricCard label="Terisi" hint="Ada penanggung jawab" value={assigned} icon="users" accentColor={palette.success} /><SummaryMetricCard label="Belum terisi" value={positions.length - assigned} icon="users" accentColor={palette.warning} /><SummaryMetricCard label="Level tertinggi" value={highest || '—'} icon="layers" accentColor={palette.info} /></View>
      {positions.length === 0 && !error ? <AppEmptyState icon={{ ios: 'point.3.connected.trianglepath.dotted', android: 'account_tree', web: 'account_tree' }} title="Struktur belum tersedia" description="Posisi organisasi akan tampil di sini setelah dikonfigurasi." /> : Object.entries(grouped).map(([unit, rows]) => <AppCard key={unit} padding={11} radius={9} style={styles.groupCard}>
        <View style={styles.groupHeader}><View style={[styles.groupIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={15} tintColor={palette.primary} /></View><View style={styles.groupCopy}><Text style={[styles.groupTitle, { color: tokens.foreground }]}>{unit}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{rows.length} posisi · {rows.filter((row) => row.nama_karyawan?.trim()).length} terisi</Text></View></View>
        <View>{rows.map((row) => <PositionRow key={String(row.id)} row={row} />)}</View>
      </AppCard>)}
      {units.length > 0 && <Text style={[styles.footerCaption, { color: tokens.textSoft }]}>Struktur dikelompokkan menurut unit usaha; “PUSAT” adalah posisi tingkat perusahaan.</Text>}
    </>}
  </CompanyProfilePageFrame>;
}

function PositionRow({ row }: { row: CompanyPosition }) {
  const { palette, tokens } = useTheme();
  const assigned = Boolean(row.nama_karyawan?.trim());
  return <View style={[styles.positionRow, { borderTopColor: tokens.borderSoft }]}>
    <View style={[styles.positionIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: assigned ? 'person.fill' : 'person', android: assigned ? 'person' : 'person_outline', web: assigned ? 'person' : 'person_outline' }} size={14} tintColor={assigned ? palette.primary : tokens.textSoft} /></View>
    <View style={styles.positionCopy}><Text numberOfLines={1} style={[styles.positionName, { color: tokens.foreground }]}>{row.jabatan?.name || 'Posisi belum dinamai'}</Text><Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{row.nama_karyawan || 'Belum ada penanggung jawab'}{row.no_hp ? ` · ${row.no_hp}` : ''}</Text></View>
    <Text style={[styles.level, { color: palette.primary }]}>L{row.jabatan?.level ?? '—'}</Text>
  </View>;
}

const styles = StyleSheet.create({ loading: { minHeight: 150, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9, lineHeight: 14 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, groupCard: { gap: 7 }, groupHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 5 }, groupIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, groupCopy: { flex: 1, gap: 2 }, groupTitle: { fontSize: 10, fontWeight: '900' }, positionRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 7 }, positionIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, positionCopy: { flex: 1, minWidth: 0, gap: 3 }, positionName: { fontSize: 9, fontWeight: '800' }, level: { fontSize: 9, fontWeight: '900' }, footerCaption: { fontSize: 8, lineHeight: 12, textAlign: 'center', paddingHorizontal: 9 } });
