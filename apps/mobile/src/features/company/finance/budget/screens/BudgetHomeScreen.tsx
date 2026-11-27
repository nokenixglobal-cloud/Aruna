//============================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetHomeScreen.tsx
//============================================================================
import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BudgetModuleLayout, BudgetRecordCard } from '../components';
import { useBudgetList, useBudgetPeriods } from '../hooks';
import { budgetRealization, budgetTotal, formatBudgetCurrency } from '../utils/budget.utils';

export function BudgetHomeScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useBudgetList(token);
  const periodWorkspace = useBudgetPeriods(token);
  const budgets = useMemo(() => [...workspace.budgets].sort((a, b) => {
    const statusPriority = (status: string) => status === 'draft' ? 0 : status === 'active' ? 1 : status === 'closed' ? 3 : 2;
    return statusPriority(a.status) - statusPriority(b.status) || Number(b.period_year ?? 0) - Number(a.period_year ?? 0) || Number(b.period_month ?? 0) - Number(a.period_month ?? 0);
  }), [workspace.budgets]);
  const financialBudgets = useMemo(() => budgets.filter((budget) => budget.status !== 'draft'), [budgets]);
  const activeCount = financialBudgets.filter((budget) => budget.status === 'active').length;
  const total = financialBudgets.reduce((sum, budget) => sum + budgetTotal(budget), 0);
  const realization = financialBudgets.reduce((sum, budget) => sum + budgetRealization(budget), 0);
  const remaining = total - realization;
  const realizationPercentage = total > 0 ? Math.min(100, Math.max(0, realization / total * 100)) : 0;
  const canCreateBudget = periodWorkspace.periods.some((period) => period.status === 'open' || period.status === 'prepared');

  return <BudgetModuleLayout title="Anggaran" subtitle="Kelola pagu, realisasi, draft, revisi, dan riwayat anggaran." onRefresh={() => { void workspace.reload(true); void periodWorkspace.reload(); }} refreshing={workspace.refreshing} stickyFooter={<AppStickyActionCard style={styles.stickyAction}>
      <View style={[styles.actionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' }} size={16} tintColor={palette.primary} /></View>
      <View style={styles.actionCopy}><Text style={[styles.actionTitle, { color: tokens.foreground }]}>Kelola anggaran</Text><Text style={[styles.actionCaption, { color: tokens.textSoft }]}>{canCreateBudget ? 'Periode siap dianggarkan' : periodWorkspace.loading ? 'Memeriksa periode…' : 'Belum ada periode terbuka'}</Text></View>
      <AppButton accessibilityLabel="Tambah anggaran" size="small" disabled={periodWorkspace.loading || !canCreateBudget} onPress={() => router.push('/dashboard/company/keuangan/anggaran/tambah' as any)} style={styles.stickyButton}><View style={styles.buttonContent}><SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={14} tintColor={palette.primaryForeground} /><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Anggaran</Text></View></AppButton>
    </AppStickyActionCard>}>
    <View style={styles.metrics}>
      <SummaryMetricCard label="Total anggaran" value={total} icon="wallet" accentColor={palette.primary} currency compactCurrency />
      <SummaryMetricCard label="Realisasi" value={realization} icon="trending.up" accentColor={palette.success} currency compactCurrency />
      <SummaryMetricCard label={remaining >= 0 ? 'Sisa anggaran' : 'Over budget'} value={Math.abs(remaining)} icon="exclamationmark.triangle" accentColor={remaining >= 0 ? palette.warning : palette.danger} currency compactCurrency />
      <SummaryMetricCard label="Anggaran aktif" value={activeCount} icon="checkmark.circle" accentColor={palette.success} />
    </View>
    <AppCard padding={10} radius={8} style={styles.progressCard}>
      <View style={styles.progressHeading}><View style={styles.actionCopy}><Text style={[styles.progressTitle, { color: tokens.foreground }]}>Realisasi Anggaran</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{realizationPercentage.toFixed(1)}% dari total anggaran</Text></View><Text style={[styles.progressAmount, { color: palette.primary }]}>{formatBudgetCurrency(realization)}</Text></View>
      <View style={[styles.progressTrack, { backgroundColor: tokens.surfaceSoft }]}><View style={[styles.progressFill, { width: `${realizationPercentage}%`, backgroundColor: palette.primary }]} /></View>
    </AppCard>
    <View style={styles.sectionHead}><Text style={[styles.heading, { color: tokens.foreground }]}>Daftar anggaran</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{budgets.length} anggaran</Text></View>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat anggaran…</Text></View> : budgets.length ? <View style={styles.list}>{budgets.map((budget) => <BudgetRecordCard key={budget.id} budget={budget} onPress={() => router.push(`/dashboard/company/keuangan/anggaran/${budget.id}` as any)} />)}</View> : <AppEmptyState title="Belum ada anggaran" description="Anggaran baru dan draft akan muncul di daftar ini. Gunakan tombol Tambah Anggaran untuk memulai." />}
  </BudgetModuleLayout>;
}

const styles = StyleSheet.create({ stickyAction: { gap: 6, paddingHorizontal: 7 }, actionIcon: { width: 33, height: 33, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, actionCopy: { flex: 1, minWidth: 0, gap: 2 }, actionTitle: { fontSize: 9, fontWeight: '800' }, actionCaption: { fontSize: 7 }, stickyButton: { minHeight: 34, paddingHorizontal: 8, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 3 }, buttonText: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, progressCard: { gap: 9 }, progressHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, progressTitle: { fontSize: 10, fontWeight: '800' }, progressAmount: { fontSize: 9, fontWeight: '800' }, progressTrack: { height: 7, overflow: 'hidden', borderRadius: 7 }, progressFill: { height: '100%', borderRadius: 7 }, sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 3 }, heading: { fontSize: 12, fontWeight: '900' }, caption: { fontSize: 8 }, list: { gap: 7 }, loading: { minHeight: 110, alignItems: 'center', justifyContent: 'center', gap: 7 }, error: { fontSize: 9 } });
