//=======================================================
//apps\mobile\src\features\rfq-center\RFQCenterScreen.tsx
//=======================================================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import type { SymbolViewProps } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppModuleShortcutCard } from '@/components/ui/cards/AppModuleShortcutCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';
import { fetchManagedRFQs, fetchRFQCenterData, fetchRFQExecutions, fetchRFQNegotiations, fetchRFQParticipations, type RFQApiMode } from './services/rfq-center.service';
import type { RFQCenterData, RFQCenterSection, RFQRecord } from './types/rfq-center.types';

const EMPTY: RFQCenterData = { rfqs: [], participations: [], incoming: [], negotiations: [], executions: [], warnings: [] };
const SECTION: Record<RFQCenterSection, { title: string; subtitle: string; icon: string }> = {
  overview: { title: 'RFQ Center', subtitle: 'Kelola pengadaan, penawaran, negosiasi, dan pelaksanaan dalam satu ruang kerja.', icon: 'square.grid.2x2' },
  rfq: { title: 'RFQ Dikelola', subtitle: 'Kelola permintaan penawaran yang dibuat oleh entitas Anda.', icon: 'doc.text.magnifyingglass' },
  penawaran: { title: 'RFQ yang Diikuti', subtitle: 'Pantau RFQ yang diikuti dan status penawarannya.', icon: 'paperplane' },
  'penawaran-masuk': { title: 'Penawaran Masuk', subtitle: 'Tinjau pemasok yang merespons RFQ Anda.', icon: 'tray.and.arrow.down' },
  negosiasi: { title: 'Negosiasi', subtitle: 'Pantau proses pembahasan harga dan komitmen dengan pemasok.', icon: 'arrow.left.arrow.right' },
  kontrak: { title: 'Kontrak & Kesepakatan', subtitle: 'Lihat hasil negosiasi yang telah disepakati dan dokumen kontraknya.', icon: 'doc.text' },
  pelaksanaan: { title: 'Pelaksanaan', subtitle: 'Pantau pekerjaan dan kewajiban dalam SPK yang berjalan.', icon: 'hammer' },
  'pantauan-progres': { title: 'Pantauan Progres', subtitle: 'Ikuti progres pekerjaan, laporan, perubahan, dan serah terima.', icon: 'chart.line.uptrend.xyaxis' },
  selesai: { title: 'RFQ Selesai', subtitle: 'Riwayat pekerjaan RFQ yang telah dituntaskan.', icon: 'checkmark.seal' },
};

const SHORTCUTS: Array<{ section: RFQCenterSection; label: string; caption: string; icon: SymbolViewProps['name'] }> = [
  { section: 'rfq', label: 'RFQ Dikelola', caption: 'Permintaan penawaran Anda', icon: { ios: 'doc.text.magnifyingglass', android: 'search', web: 'search' } },
  { section: 'penawaran', label: 'RFQ yang Diikuti', caption: 'Partisipasi dan status penawaran', icon: { ios: 'paperplane', android: 'send', web: 'send' } },
  { section: 'penawaran-masuk', label: 'Penawaran Masuk', caption: 'Respons dari para pemasok', icon: { ios: 'tray.and.arrow.down', android: 'move_to_inbox', web: 'move_to_inbox' } },
  { section: 'negosiasi', label: 'Negosiasi', caption: 'Pembahasan harga dan komitmen', icon: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' } },
  { section: 'kontrak', label: 'Kontrak & Kesepakatan', caption: 'Kesepakatan hasil negosiasi', icon: { ios: 'doc.text', android: 'description', web: 'description' } },
  { section: 'pelaksanaan', label: 'Pelaksanaan', caption: 'Pekerjaan yang sedang berjalan', icon: { ios: 'hammer', android: 'handyman', web: 'handyman' } },
  { section: 'pantauan-progres', label: 'Pantauan Progres', caption: 'Laporan dan serah terima', icon: { ios: 'chart.line.uptrend.xyaxis', android: 'monitoring', web: 'monitoring' } },
  { section: 'selesai', label: 'RFQ Selesai', caption: 'Riwayat pekerjaan tuntas', icon: { ios: 'checkmark.seal', android: 'task_alt', web: 'task_alt' } },
];

export type RFQCenterContextMode = 'COMPANY' | 'TENANT' | 'UNIT';

export function RFQCenterScreen({ section, contextMode = 'COMPANY', contextUuid }: { section: RFQCenterSection; contextMode?: RFQCenterContextMode; contextUuid?: string }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const [data, setData] = useState<RFQCenterData>(EMPTY);
  const [rows, setRows] = useState<RFQRecord[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const copy = SECTION[section];
  const apiMode: RFQApiMode = contextMode === 'TENANT' ? 'TENANT' : 'COMPANY';
  const routeRoot = contextUuid ? `/dashboard/${encodeURIComponent(contextUuid)}/rfq-center` : '/dashboard/company/rfq-center';
  const dashboardRoot = contextUuid ? `/dashboard/${encodeURIComponent(contextUuid)}` : '/dashboard';
  const scopeLabel = contextMode === 'TENANT' ? 'Tenant' : contextMode === 'UNIT' ? 'Unit Usaha' : 'Company';

  const load = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      if (section === 'overview') {
        const result = await fetchRFQCenterData(token, apiMode);
        setData(result);
        setRows([]);
        return;
      }
      let result: RFQRecord[] = [];
      if (section === 'rfq') result = await fetchManagedRFQs(token, apiMode);
      if (section === 'penawaran') result = await fetchRFQParticipations(token, apiMode);
      if (section === 'penawaran-masuk') result = (await fetchManagedRFQs(token, apiMode)).filter((item) => Number(item.offer_count ?? 0) > 0);
      if (section === 'negosiasi') result = await fetchRFQNegotiations(token, apiMode);
      if (section === 'kontrak') result = (await fetchRFQNegotiations(token, apiMode)).filter((item) => String(item.latest_round_status ?? '').toUpperCase() === 'ACCEPTED');
      if (section === 'pelaksanaan' || section === 'pantauan-progres' || section === 'selesai') {
        result = await fetchRFQExecutions(token, apiMode);
        if (section === 'selesai') result = result.filter((item) => String(item.status).toUpperCase() === 'COMPLETED');
        else if (section === 'pantauan-progres') result = result.filter((item) => !['COMPLETED', 'CANCELLED'].includes(String(item.status).toUpperCase()));
      }
      setRows(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data RFQ Center gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiMode, section, token]);

  useEffect(() => { void load(); }, [load]);

  const visibleRows = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('id-ID');
    return rows.filter((row) => !needle || searchableText(row).includes(needle));
  }, [query, rows]);

  if (!token || !user) return <Redirect href="/login" />;
  if (contextMode === 'TENANT' ? !hasUserScope(user, 'tenant') : !hasUserScope(user, 'company')) return <Redirect href="/products" />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={copy.title} subtitle={copy.subtitle} onBack={() => { if (section === 'overview') router.replace(dashboardRoot as any); else if (router.canGoBack()) router.back(); else router.replace(routeRoot as any); }} backAccessibilityLabel={section === 'overview' ? `Kembali ke dashboard ${scopeLabel}` : 'Kembali ke halaman sebelumnya'} trailing={<Pressable accessibilityRole="button" accessibilityLabel="Muat ulang data" onPress={() => void load(true)} style={styles.refresh}><SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={18} tintColor={palette.primary} /></Pressable>} />
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={palette.primary} />}>
      {section === 'overview' ? <>
        <View style={styles.statGrid}>
          <SummaryMetricCard label="RFQ Dikelola" value={data.rfqs.length} icon="doc.text" accentColor={palette.primary} />
          <SummaryMetricCard label="Penawaran Masuk" value={data.incoming.length} icon="tray.and.arrow.down" accentColor={palette.info} />
          <SummaryMetricCard label="Negosiasi Aktif" value={data.negotiations.filter((item) => !['ACCEPTED', 'REJECTED', 'CANCELLED'].includes(String(item.latest_round_status ?? '').toUpperCase())).length} icon="arrow.left.arrow.right" accentColor={palette.warning} />
          <SummaryMetricCard label="Pelaksanaan" value={data.executions.filter((item) => !['COMPLETED', 'CANCELLED'].includes(String(item.status).toUpperCase())).length} icon="hammer" accentColor={palette.success} />
        </View>
        {data.warnings.map((warning) => <StateCard key={warning} message={warning} danger />)}
        <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Ruang kerja RFQ</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Pilih tahap pengadaan yang ingin Anda kelola.</Text></View>
        <View style={styles.shortcutGrid}>{SHORTCUTS.map((item) => <AppModuleShortcutCard key={item.section} title={item.label} description={item.caption} icon={item.icon} onPress={() => router.push(`${routeRoot}/${item.section}` as any)} />)}</View>
        <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Aktivitas terbaru</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>RFQ yang terakhir diperbarui.</Text></View>
        {loading ? <LoadingState /> : error ? <StateCard message={error} danger /> : data.rfqs.length ? data.rfqs.slice(0, 5).map((item) => <RecordCard key={String(item.id)} section="rfq" row={item} />) : <StateCard message="Belum ada RFQ yang dikelola." />}
      </> : <>
        <View style={styles.listMeta}><View style={[styles.countPill, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.countText, { color: palette.primary }]}>{visibleRows.length} data</Text></View><View style={styles.searchWrap}><AppTextInput value={query} onChangeText={setQuery} placeholder="Cari RFQ…" returnKeyType="search" density="compact" containerStyle={styles.searchInputShell} style={styles.searchInput} leading={<SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={15} tintColor={tokens.textSoft} />} /></View></View>
        {loading ? <LoadingState /> : error ? <StateCard message={error} danger /> : visibleRows.length ? visibleRows.map((row, index) => <RecordCard key={String(row.id ?? row.rfq_id ?? row.offer_id ?? index)} section={section} row={row} />) : <StateCard message={query ? 'Tidak ada data yang cocok dengan pencarian.' : emptyMessage(section)} />}
      </>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(dashboardRoot as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

function RecordCard({ section, row }: { section: RFQCenterSection; row: RFQRecord }) {
  const { palette, tokens } = useTheme();
  const title = String(row.title || row.rfq_title || row.entity_name || row.internal_reference || 'RFQ');
  const reference = String(row.internal_reference || row.reference || row.code || '');
  const status = String(row.status || row.latest_round_status || row.offer_status || '—').replace(/_/g, ' ');
  const counterpart = String(row.counterpart_name || row.bidder_name || row.supplier_name || row.owner_name || row.requesting_unit_name || 'Entitas terkait');
  const amount = Number(row.latest_grand_total ?? row.grand_total ?? row.estimated_budget ?? row.current_grand_total ?? 0);
  const statusColor = statusTone(String(row.status || row.latest_round_status || row.offer_status || ''), palette, tokens);
  const progress = Number(row.progress_percent ?? 0);
  const meta = section === 'rfq'
    ? `${row.offer_count ?? 0} penawaran · ${row.city_name || row.province_name || 'Lokasi belum dicantumkan'}`
    : section === 'penawaran'
      ? `${counterpart} · ${row.submission_deadline ? formatDate(row.submission_deadline) : 'RFQ yang diikuti'}`
      : section === 'penawaran-masuk'
        ? `${row.offer_count ?? 0} penawaran masuk · ${row.submission_deadline ? `Tenggat ${formatDate(row.submission_deadline)}` : 'Menunggu evaluasi'}`
        : section === 'negosiasi' || section === 'kontrak'
          ? `${counterpart} · ${Number(row.round_count ?? 0)} putaran negosiasi`
          : `${row.spk_number || 'SPK'} · ${counterpart}`;
  return <AppCard padding={12} radius={7} style={styles.record}>
    <View style={styles.recordTop}><View style={[styles.recordIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: SECTION[section].icon as any, android: 'description', web: 'description' }} size={17} tintColor={palette.primary} /></View><View style={styles.recordCopy}><Text numberOfLines={2} style={[styles.recordTitle, { color: tokens.foreground }]}>{title}</Text>{reference && <Text numberOfLines={1} style={[styles.recordReference, { color: tokens.textSoft }]}>{reference}</Text>}</View><View style={[styles.status, { backgroundColor: statusColor.bg }]}><Text numberOfLines={1} style={[styles.statusText, { color: statusColor.fg }]}>{statusLabel(status)}</Text></View></View>
    <Text numberOfLines={2} style={[styles.recordMeta, { color: tokens.textSoft }]}>{meta}</Text>
    {(amount > 0 || section === 'pelaksanaan' || section === 'pantauan-progres' || section === 'selesai') && <View style={styles.recordBottom}>{amount > 0 && <Text style={[styles.amount, { color: tokens.foreground }]}>{money(amount)}</Text>}{section !== 'rfq' && section !== 'penawaran' && <Text style={[styles.recordDate, { color: tokens.textSoft }]}>{formatDate(row.updated_at || row.created_at)}</Text>}</View>}
    {(section === 'pelaksanaan' || section === 'pantauan-progres' || section === 'selesai') && <View style={[styles.progressTrack, { backgroundColor: tokens.borderSoft }]}><View style={[styles.progressFill, { backgroundColor: palette.primary, width: `${Math.max(0, Math.min(100, progress))}%` }]} /></View>}
  </AppCard>;
}

function LoadingState() { const { palette, tokens } = useTheme(); return <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={{ color: tokens.textSoft, fontSize: 11 }}>Memuat data RFQ…</Text></View>; }
function StateCard({ message, danger = false }: { message: string; danger?: boolean }) { const { palette, tokens } = useTheme(); return <AppCard padding={14} radius={7}><Text style={{ color: danger ? palette.danger : tokens.textSoft, fontSize: 11, lineHeight: 17 }}>{message}</Text></AppCard>; }
function emptyMessage(section: RFQCenterSection) { return section === 'rfq' ? 'Belum ada permintaan penawaran perusahaan.' : section === 'penawaran' ? 'Belum ada RFQ yang diikuti.' : section === 'penawaran-masuk' ? 'Belum ada penawaran masuk.' : section === 'negosiasi' ? 'Belum ada negosiasi berjalan.' : section === 'kontrak' ? 'Belum ada kesepakatan yang diterima.' : section === 'selesai' ? 'Belum ada pelaksanaan yang selesai.' : 'Belum ada data pada tahap ini.'; }
function searchableText(row: RFQRecord) { return [row.title, row.rfq_title, row.internal_reference, row.reference, row.owner_name, row.supplier_name, row.counterpart_name, row.requesting_unit_name, row.status].filter(Boolean).join(' ').toLocaleLowerCase('id-ID'); }
function money(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value); }
function formatDate(value?: string) { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); }
function statusLabel(value: string) { const key = value.toUpperCase(); const labels: Record<string, string> = { PUBLISHED: 'Aktif', DRAFT: 'Draft', CLOSED: 'Ditutup', CANCELLED: 'Dibatalkan', PENDING: 'Menunggu', ACCEPTED: 'Disepakati', REJECTED: 'Ditolak', PROPOSED: 'Negosiasi', COMPLETED: 'Selesai', IN_PROGRESS: 'Berjalan', UNDER_REVIEW: 'Ditinjau', PREPARATION: 'Persiapan', REVISION_REQUIRED: 'Revisi' }; return labels[key] || value; }
function statusTone(status: string, palette: any, tokens: any) { const key = status.toUpperCase(); if (['ACCEPTED', 'COMPLETED', 'PUBLISHED'].includes(key)) return { fg: palette.success, bg: `${palette.success}18` }; if (['REJECTED', 'CANCELLED'].includes(key)) return { fg: palette.danger, bg: `${palette.danger}18` }; if (['PENDING', 'PROPOSED', 'UNDER_REVIEW', 'REVISION_REQUIRED'].includes(key)) return { fg: palette.warning, bg: `${palette.warning}18` }; return { fg: tokens.textSoft, bg: tokens.surfaceSoft }; }

const styles = StyleSheet.create({
  safe: { flex: 1 }, header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth }, back: { width: 35, height: 35, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, headerCopy: { flex: 1, minWidth: 0 }, headerTitle: { fontSize: 13, fontWeight: '800' }, headerSubtitle: { fontSize: 9, marginTop: 1 }, refresh: { width: 34, height: 36, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 13, paddingBottom: 22, gap: 9 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, marginBottom: 2 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 14, fontWeight: '800' }, heroDescription: { fontSize: 10, lineHeight: 15 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, sectionHead: { gap: 3, marginTop: 5 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 10, lineHeight: 15 },
  shortcutGrid: { gap: 7 }, listMeta: { flexDirection: 'row', alignItems: 'center', gap: 9, marginVertical: 2 }, countPill: { borderRadius: 99, paddingHorizontal: 9, paddingVertical: 6 }, countText: { fontSize: 9, fontWeight: '800' }, searchWrap: { flex: 1, minWidth: 0 }, searchInputShell: { minHeight: 38, borderRadius: 8, paddingHorizontal: 8 }, searchInput: { minHeight: 36, paddingVertical: 0, fontSize: 11 },
  record: { gap: 7, marginBottom: 1 }, recordTop: { flexDirection: 'row', alignItems: 'center', gap: 8 }, recordIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, recordCopy: { flex: 1, minWidth: 0, gap: 2 }, recordTitle: { fontSize: 11, lineHeight: 15, fontWeight: '800' }, recordReference: { fontSize: 9 }, status: { maxWidth: 94, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5 }, statusText: { fontSize: 8, fontWeight: '800' }, recordMeta: { fontSize: 9, lineHeight: 14, paddingLeft: 40 }, recordBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 40 }, amount: { fontSize: 11, fontWeight: '800' }, recordDate: { fontSize: 9 }, progressTrack: { height: 4, overflow: 'hidden', borderRadius: 99, marginLeft: 40 }, progressFill: { height: '100%', borderRadius: 99 }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 },
});
