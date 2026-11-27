import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppBottomSheet } from '@/components/ui/overlays/AppBottomSheet';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { ExpenseModuleLayout, ExpenseRecordRow } from '../components';
import { useExpenseRecords } from '../hooks';
import { deleteExpense } from '../services/expense.service';
import { formatExpenseCurrency } from '../utils/expense.utils';
import type { ExpenseRecord } from '../types/expense.types';

export function ExpensesHomeScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useExpenseRecords(token);
  const [targetDelete, setTargetDelete] = useState<ExpenseRecord | null>(null);
  const [ownerPassword, setOwnerPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [dialog, setDialog] = useState<{ title: string; description: string; tone?: 'success' | 'danger' | 'warning'; icon?: 'checkmark' | 'info' | 'warning' } | null>(null);
  const monthlyRows = useMemo(() => {
    const month = new Date().toISOString().slice(0, 7);
    return workspace.records.filter((row) => String(row.date ?? '').slice(0, 7) === month);
  }, [workspace.records]);
  const averageExpense = monthlyRows.length ? workspace.summary.total / monthlyRows.length : 0;
  const activeCategoryCount = new Set(workspace.records.map((row) => row.expense_category_name).filter(Boolean)).size;

  const confirmDelete = async () => {
    if (!token || !targetDelete || !ownerPassword.trim()) return;
    setDeleting(true);
    try {
      await deleteExpense(token, targetDelete.id, ownerPassword);
      setTargetDelete(null); setOwnerPassword('');
      await workspace.reload(true);
      setDialog({ title: 'Transaksi dihapus', description: 'Data pengeluaran berhasil dihapus.', tone: 'success', icon: 'checkmark' });
    } catch (cause) {
      setDialog({ title: 'Gagal menghapus', description: cause instanceof Error ? cause.message : 'Transaksi tidak dapat dihapus.', tone: 'danger', icon: 'info' });
    } finally { setDeleting(false); }
  };

  return <ExpenseModuleLayout title="Pengeluaran" subtitle="Pantau transaksi kas keluar dan catat pengeluaran perusahaan." backToFinance onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><AppButton title="Pengeluaran" size="small" onPress={() => router.push('/dashboard/company/keuangan/pengeluaran/tambah' as any)} style={styles.actionButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Pengeluaran</Text></View></AppButton><AppButton title="Berulang" size="small" variant="outline" onPress={() => router.push('/dashboard/company/keuangan/pengeluaran/recurring' as any)} style={styles.actionButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'repeat', android: 'repeat', web: 'repeat' }} size={13} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Berulang</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Pengeluaran bulan ini" value={workspace.summary.total} icon="trending.down" accentColor={palette.danger} currency compactCurrency />
      <SummaryMetricCard label="Transaksi bulan ini" value={monthlyRows.length} icon="doc.text" accentColor={palette.primary} />
      <SummaryMetricCard label="Kategori terpakai" value={activeCategoryCount} icon="grid" accentColor={palette.warning} />
      <SummaryMetricCard label="Rata-rata transaksi" value={averageExpense} icon="wallet" accentColor={palette.success} currency compactCurrency />
    </View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.listCard}>
      <View style={styles.sectionHeading}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.down.circle', android: 'south_west', web: 'south_west' }} size={16} tintColor={palette.primary} /></View><View style={styles.sectionCopy}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Daftar Pengeluaran</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Riwayat transaksi pengeluaran</Text></View><AppButton title="Lihat semua" variant="ghost" size="small" onPress={() => router.push('/dashboard/company/keuangan/pengeluaran/list' as any)} textStyle={{ fontSize: 9 }} /></View>
      {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat transaksi…</Text></View> : workspace.records.length ? <View>{workspace.records.slice(0, 6).map((row) => <ExpenseRecordRow key={row.id} record={row} onDelete={() => { setTargetDelete(row); setOwnerPassword(''); }} />)}</View> : <AppEmptyState title="Belum ada pengeluaran" description="Transaksi yang sudah dicatat akan muncul di daftar ini." />}
    </AppCard>
    {workspace.summary.categories.length ? <AppCard padding={10} radius={8} style={styles.categoryCard}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Ringkasan per kategori</Text>{workspace.summary.categories.map((category) => <View key={category.name} style={[styles.categoryRow, { borderBottomColor: tokens.borderSoft }]}><Text numberOfLines={1} style={[styles.categoryName, { color: tokens.foreground }]}>{category.name}</Text><Text style={[styles.categoryAmount, { color: palette.primary }]}>{formatExpenseCurrency(category.total)}</Text></View>)}</AppCard> : null}
    <AppBottomSheet visible={Boolean(targetDelete)} onClose={() => { if (!deleting) { setTargetDelete(null); setOwnerPassword(''); } }} title="Konfirmasi Hapus" subtitle="Transaksi akan dihapus dari daftar." maxHeight="58%">
      <Text style={[styles.deleteDescription, { color: tokens.textSoft }]}>Masukkan password owner untuk menghapus transaksi ini.</Text>
      <AppTextInput label="Password Owner" value={ownerPassword} onChangeText={setOwnerPassword} secureTextEntry autoCapitalize="none" placeholder="Masukkan password owner" />
      <View style={styles.deleteActions}><AppButton title="Batal" size="small" variant="outline" disabled={deleting} onPress={() => { setTargetDelete(null); setOwnerPassword(''); }} style={styles.actionButton} /><AppButton title="Hapus transaksi" size="small" variant="secondary" disabled={!ownerPassword.trim()} loading={deleting} onPress={() => void confirmDelete()} style={[styles.actionButton, { backgroundColor: palette.danger, borderColor: palette.danger }]} textStyle={{ color: '#FFFFFF' }} /></View>
    </AppBottomSheet>
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} tone={dialog?.tone ?? 'warning'} icon={dialog?.icon ?? 'info'} confirmLabel="OK" showCancelButton={false} onClose={() => setDialog(null)} onConfirm={() => setDialog(null)} />
  </ExpenseModuleLayout>;
}

const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, actionButton: { flex: 1, minHeight: 34, paddingHorizontal: 8, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }, buttonText: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, listCard: { gap: 7 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120, 130, 150, .18)' }, sectionIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, sectionCopy: { flex: 1, minWidth: 0, gap: 2 }, sectionTitle: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9 }, loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center', gap: 7 }, categoryCard: { gap: 5 }, categoryRow: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth }, categoryName: { flex: 1, fontSize: 9, fontWeight: '700' }, categoryAmount: { fontSize: 9, fontWeight: '800' }, deleteDescription: { fontSize: 10, lineHeight: 15 }, deleteActions: { flexDirection: 'row', gap: 8, paddingTop: 5 } });
