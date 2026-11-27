import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { FundRequestModuleLayout, FundRequestRecordRow } from '../components';
import { useFundRequests } from '../hooks';
import type { FundRequestStatus } from '../types/fund-request.types';

const FILTERS: Array<{ value: 'all' | FundRequestStatus; label: string }> = [{ value: 'all', label: 'Semua' }, { value: 'submitted', label: 'Diajukan' }, { value: 'pending', label: 'Menunggu' }, { value: 'approved', label: 'Disetujui' }, { value: 'rejected', label: 'Ditolak' }, { value: 'paid', label: 'Dibayar' }, { value: 'cancelled', label: 'Dibatalkan' }];

export function FundRequestListScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useFundRequests(token);
  const [filter, setFilter] = useState<'all' | FundRequestStatus>('all');
  const requests = useMemo(() => filter === 'all' ? workspace.requests : workspace.requests.filter((row) => row.status === filter), [filter, workspace.requests]);
  return <FundRequestModuleLayout title="Daftar Permintaan Dana" subtitle="Semua pengajuan dana dan status prosesnya." onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>{FILTERS.map((item) => { const active = filter === item.value; return <Pressable key={item.value} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setFilter(item.value)} style={[styles.filter, { borderColor: active ? `${palette.primary}55` : tokens.borderSoft, backgroundColor: active ? tokens.primarySoft : tokens.card }]}><Text style={[styles.filterText, { color: active ? palette.primary : tokens.textSoft }]}>{item.label}</Text></Pressable>; })}</ScrollView>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat pengajuan…</Text></View> : requests.length ? <AppCard padding={10} radius={8}><View style={styles.listHeading}><Text style={[styles.title, { color: tokens.foreground }]}>{filter === 'all' ? 'Semua Pengajuan' : FILTERS.find((item) => item.value === filter)?.label}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{requests.length} data</Text></View>{requests.map((request) => <FundRequestRecordRow key={request.id} request={request} />)}</AppCard> : <AppEmptyState title={filter === 'all' ? 'Belum ada permintaan dana' : 'Tidak ada data'} description={filter === 'all' ? 'Pengajuan akan muncul setelah dibuat.' : 'Tidak ada permintaan dana dengan status ini.'} />}
  </FundRequestModuleLayout>;
}

const styles = StyleSheet.create({ filters: { gap: 6, paddingRight: 4 }, filter: { minHeight: 30, justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 10 }, filterText: { fontSize: 8, fontWeight: '800' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 7 }, listHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 5 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8 }, error: { fontSize: 9 } });
