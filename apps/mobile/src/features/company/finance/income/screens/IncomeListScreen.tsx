import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { IncomeModuleLayout, IncomeRecordRow } from '../components';
import { useIncomeRecords } from '../hooks';

export function IncomeListScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useIncomeRecords(token);
  return <IncomeModuleLayout title="Riwayat Pemasukan" subtitle="Semua transaksi pemasukan perusahaan." onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>Catat transaksi baru</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pemasukan kas perusahaan</Text></View><AppButton title="Pemasukan" size="small" onPress={() => router.push('/dashboard/company/keuangan/pemasukan/tambah' as any)} style={styles.button} textStyle={styles.buttonLabel} /></AppStickyActionCard>}>
    {data.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{data.error}</Text> : null}
    {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat riwayat…</Text></View> : data.records.length ? <AppCard padding={10} radius={8} style={styles.card}><View style={styles.heading}><Text style={[styles.title, { color: tokens.foreground }]}>Riwayat Transaksi</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{data.records.length} transaksi</Text></View>{data.records.map((record) => <IncomeRecordRow key={record.id} record={record} />)}</AppCard> : <AppEmptyState title="Belum ada transaksi" description="Semua transaksi pemasukan akan tampil di sini." />}
  </IncomeModuleLayout>;
}
const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, copy: { flex: 1, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, button: { minHeight: 34, paddingHorizontal: 10, borderRadius: 7 }, buttonLabel: { fontSize: 9, fontWeight: '800' }, error: { fontSize: 9 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, card: { gap: 6 }, heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 7 } });
