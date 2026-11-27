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
import { IncomeModuleLayout, IncomeRecordRow } from '../components';
import { useIncomeRecords } from '../hooks';
import { formatIncomeCurrency } from '../utils/income.utils';

export function IncomeHomeScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useIncomeRecords(token);
  const monthRows = useMemo(() => { const key = new Date().toISOString().slice(0, 7); return data.records.filter((row) => row.income_date.slice(0, 7) === key); }, [data.records]);
  const monthTotal = monthRows.reduce((sum, row) => sum + row.amount, 0); const categoryCount = new Set(monthRows.map((row) => row.category_name).filter(Boolean)).size; const average = monthRows.length ? monthTotal / monthRows.length : 0;
  return <IncomeModuleLayout title="Pemasukan" subtitle="Catat dan pantau transaksi kas masuk." backToFinance onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><AppButton title="Pemasukan" size="small" onPress={() => router.push('/dashboard/company/keuangan/pemasukan/tambah' as any)} style={styles.button}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Pemasukan</Text></View></AppButton><AppButton title="Riwayat" size="small" variant="outline" onPress={() => router.push('/dashboard/company/keuangan/pemasukan/list' as any)} style={styles.button}><View style={styles.buttonContent}><SymbolView name={{ ios: 'list.bullet', android: 'list', web: 'list' }} size={13} tintColor={palette.primary} /><Text style={[styles.buttonLabel, { color: palette.primary }]}>Riwayat</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}><SummaryMetricCard label="Pemasukan bulan ini" value={monthTotal} icon="trending.up" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label="Transaksi bulan ini" value={monthRows.length} icon="doc.text" accentColor={palette.primary} /><SummaryMetricCard label="Kategori terpakai" value={categoryCount} icon="grid" accentColor={palette.warning} /><SummaryMetricCard label="Rata-rata transaksi" value={average} icon="wallet" accentColor={palette.success} currency compactCurrency /></View>
    {data.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{data.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.card}><View style={styles.heading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.down.circle', android: 'south_west', web: 'south_west' }} size={16} tintColor={palette.success} /></View><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>Daftar Pemasukan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Transaksi terbaru perusahaan</Text></View><AppButton title="Lihat semua" variant="ghost" size="small" textStyle={{ fontSize: 9 }} onPress={() => router.push('/dashboard/company/keuangan/pemasukan/list' as any)} /></View>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat transaksi…</Text></View> : data.records.length ? data.records.slice(0, 6).map((record) => <IncomeRecordRow key={record.id} record={record} />) : <AppEmptyState title="Belum ada pemasukan" description="Transaksi pemasukan yang dicatat akan muncul di sini." actionLabel="Catat Pemasukan" onAction={() => router.push('/dashboard/company/keuangan/pemasukan/tambah' as any)} />}
    </AppCard>
    <AppCard padding={10} radius={8} style={styles.totals}><Text style={[styles.title, { color: tokens.foreground }]}>Ringkasan periode berjalan</Text><View style={styles.totalLine}><Text style={[styles.caption, { color: tokens.textSoft }]}>Total transaksi bulan ini</Text><Text style={[styles.total, { color: palette.success }]}>{formatIncomeCurrency(monthTotal)}</Text></View></AppCard>
  </IncomeModuleLayout>;
}
const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, button: { flex: 1, minHeight: 34, paddingHorizontal: 8, borderRadius: 7 }, buttonContent: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, card: { gap: 7 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, icon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9 }, loading: { minHeight: 90, justifyContent: 'center', alignItems: 'center', gap: 7 }, totals: { gap: 8 }, totalLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, total: { fontSize: 10, fontWeight: '900' } });
