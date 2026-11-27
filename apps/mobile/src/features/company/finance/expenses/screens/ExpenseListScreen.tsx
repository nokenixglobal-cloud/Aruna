import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { ExpenseModuleLayout, ExpenseRecordRow } from '../components';
import { useExpenseRecords } from '../hooks';

export function ExpenseListScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useExpenseRecords(token);
  return <ExpenseModuleLayout title="Daftar Pengeluaran" subtitle="Semua transaksi pengeluaran perusahaan." onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Catat transaksi baru</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pengeluaran kas perusahaan</Text></View><AppButton title="Pengeluaran" size="small" onPress={() => router.push('/dashboard/company/keuangan/pengeluaran/tambah' as any)} style={styles.action}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Pengeluaran</Text></View></AppButton></AppStickyActionCard>}>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat transaksi…</Text></View> : workspace.records.length ? <AppCard padding={10} radius={8}><View style={styles.header}><Text style={[styles.title, { color: tokens.foreground }]}>Riwayat Transaksi</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{workspace.records.length} transaksi</Text></View>{workspace.records.map((record) => <ExpenseRecordRow key={record.id} record={record} />)}</AppCard> : <AppEmptyState title="Belum ada transaksi" description="Semua transaksi pengeluaran perusahaan akan tampil di sini." />}
  </ExpenseModuleLayout>;
}

const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, stickyCopy: { flex: 1, gap: 2 }, action: { minHeight: 34, paddingHorizontal: 9, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 8, fontWeight: '800' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 }, header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 7 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8 }, error: { fontSize: 9 } });
