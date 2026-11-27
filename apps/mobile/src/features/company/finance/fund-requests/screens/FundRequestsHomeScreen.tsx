import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { FundRequestModuleLayout, FundRequestRecordRow } from '../components';
import { useFundRequests } from '../hooks';
import { formatFundRequestCurrency } from '../utils/fund-request.utils';

export function FundRequestsHomeScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useFundRequests(token);
  const pending = workspace.requests.filter((row) => row.status === 'pending' || row.status === 'submitted' || row.status === 'review').length;
  const approved = workspace.requests.filter((row) => row.status === 'approved').length;
  const total = workspace.requests.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const recent = useMemo(() => workspace.requests.slice(0, 6), [workspace.requests]);
  return <FundRequestModuleLayout title="Permintaan Dana" subtitle="Ajukan dan pantau proses permintaan dana perusahaan." backToFinance onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Ajukan kebutuhan dana</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pilih pagu anggaran yang aktif</Text></View><AppButton title="Ajukan Dana" size="small" onPress={() => router.push('/dashboard/company/keuangan/permintaan-dana/tambah' as any)} style={styles.action}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Ajukan Dana</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}><SummaryMetricCard label="Total Pengajuan" value={workspace.requests.length} icon="wallet" accentColor={palette.primary} /><SummaryMetricCard label="Menunggu" value={pending} icon="clock" accentColor={palette.warning} /><SummaryMetricCard label="Disetujui" value={approved} icon="checkmark.circle" accentColor={palette.success} /><SummaryMetricCard label="Total Nilai" value={total} icon="creditcard" accentColor={palette.info} currency compactCurrency /></View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.listCard}><View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'list.bullet.rectangle', android: 'view_list', web: 'view_list' }} size={15} tintColor={palette.primary} /></View><View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Daftar Pengajuan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pantau nominal, penerima, dan status</Text></View><AppButton title="Lihat semua" variant="ghost" size="small" onPress={() => router.push('/dashboard/company/keuangan/permintaan-dana/list' as any)} textStyle={{ fontSize: 9 }} /></View>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat permintaan dana…</Text></View> : recent.length ? <View>{recent.map((request) => <FundRequestRecordRow key={request.id} request={request} />)}</View> : <AppEmptyState title="Belum ada permintaan dana" description="Pengajuan dana yang dibuat akan muncul di sini." />}
      {workspace.requests.length > recent.length ? <Text style={[styles.more, { color: tokens.textSoft }]}>{workspace.requests.length - recent.length} pengajuan lainnya tersedia di daftar lengkap.</Text> : null}
    </AppCard>
    <AppCard padding={10} radius={8} style={styles.infoCard}><View style={styles.infoIcon}><SymbolView name={{ ios: 'info.circle', android: 'info_outline', web: 'info_outline' }} size={15} tintColor={palette.primary} /></View><Text style={[styles.caption, { color: tokens.textSoft }]}>Pengajuan menggunakan anggaran aktif dan hanya dapat diproses sampai sisa pagu itemnya.</Text></AppCard>
  </FundRequestModuleLayout>;
}

const styles = StyleSheet.create({ sticky: { gap: 8, paddingHorizontal: 8 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 9, fontWeight: '800' }, action: { minHeight: 34, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonLabel: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, listCard: { gap: 7 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.2)' }, sectionIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center', gap: 7 }, error: { fontSize: 9 }, more: { paddingTop: 3, textAlign: 'center', fontSize: 8 }, infoCard: { flexDirection: 'row', alignItems: 'center', gap: 8 }, infoIcon: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' } });
