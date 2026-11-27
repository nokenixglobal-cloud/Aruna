//==============================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetDetailScreen.tsx
//==============================================================================
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BudgetAllocationCard, BudgetItemCard, BudgetModuleLayout, BudgetStatusBadge } from '../components';
import { useBudgetPeriods, useBudgetRecord } from '../hooks';
import { finalizeBudget } from '../services/budget.service';
import { budgetPeriodLabel, budgetRealization, budgetTotal, formatBudgetCurrency } from '../utils/budget.utils';

type BudgetDialogState = { title: string; description: string; tone?: 'primary' | 'danger' | 'success' | 'warning'; icon?: 'trash' | 'pause' | 'play' | 'publish' | 'withdraw' | 'calendar' | 'checkmark' | 'info' | 'warning'; onConfirm?: () => void };

export function BudgetDetailScreen({ history = false }: { history?: boolean }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useBudgetRecord(token, id);
  const periodWorkspace = useBudgetPeriods(token);
  const [finalizing, setFinalizing] = useState(false);
  const [finalizeDialogOpen, setFinalizeDialogOpen] = useState(false);
  const [dialog, setDialog] = useState<BudgetDialogState | null>(null);
  const budget = workspace.budget;
  const total = budget ? budgetTotal(budget) : 0;
  const realization = budget ? budgetRealization(budget) : 0;
  const remaining = total - realization;
  const realizationPercentage = total > 0 ? Math.min(100, Math.max(0, realization / total * 100)) : 0;
  const accountingPeriod = budget && periodWorkspace.periods.find((period) => Number(period.year) === Number(budget.period_year) && Number(period.month) === Number(budget.period_month));
  const canRevise = budget?.status === 'active' && (accountingPeriod?.status === 'open' || accountingPeriod?.status === 'prepared');
  const finalize = async () => {
    if (!token || !id) return;
    setFinalizing(true);
    try {
      await finalizeBudget(token, id);
      await workspace.reload(true);
      setFinalizeDialogOpen(false);
      setDialog({ title: 'Anggaran difinalisasi', description: 'Status anggaran sudah diperbarui.', tone: 'success', icon: 'checkmark' });
    } catch (cause) {
      setFinalizeDialogOpen(false);
      setDialog({ title: 'Finalisasi gagal', description: cause instanceof Error ? cause.message : 'Anggaran tidak dapat difinalisasi.', tone: 'danger', icon: 'info' });
    } finally { setFinalizing(false); }
  };
  const closeDialog = () => { const action = dialog?.onConfirm; setDialog(null); action?.(); };

  const stickyAction = !history && budget?.status === 'draft'
    ? <AppStickyActionCard style={styles.stickyAction}><Text style={[styles.stickyLabel, { color: tokens.textSoft }]}>Tinjau anggaran sebelum digunakan</Text><AppButton title="Finalisasi anggaran" size="small" textStyle={styles.stickyButtonLabel} loading={finalizing} onPress={() => setFinalizeDialogOpen(true)} style={styles.stickyButton} /></AppStickyActionCard>
    : !history && budget && budget.status !== 'draft'
      ? <AppStickyActionCard style={styles.stickyButtonsCard}><View style={styles.stickyButtons}><AppButton title="Riwayat Anggaran" variant="outline" size="small" textStyle={styles.compactButtonLabel} onPress={() => router.push(`/dashboard/company/keuangan/anggaran/riwayat?budgetId=${encodeURIComponent(id)}` as any)} style={styles.compactButton} />{canRevise ? <AppButton title="Revisi Anggaran" size="small" textStyle={styles.compactButtonLabel} onPress={() => router.push(`/dashboard/company/keuangan/anggaran/revisi?budgetId=${encodeURIComponent(id)}` as any)} style={styles.compactButton} /> : null}</View></AppStickyActionCard>
      : undefined;

  return <BudgetModuleLayout title={history ? 'Detail Riwayat Anggaran' : 'Detail Anggaran'} subtitle={budget ? budgetPeriodLabel(budget.period_month, budget.period_year) : 'Rincian periode dan alokasi anggaran.'} backToBudget onRefresh={() => void workspace.reload(true)} refreshing={workspace.refreshing} stickyFooter={stickyAction}>
    {workspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat detail anggaran…</Text></View> : workspace.error ? <AppEmptyState title="Detail anggaran tidak tersedia" description={workspace.error} /> : budget ? <>
      <View style={styles.header}><View style={styles.nameBlock}><Text style={[styles.title, { color: tokens.foreground }]}>{budget.name || 'Anggaran'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{budgetPeriodLabel(budget.period_month, budget.period_year)}</Text></View><BudgetStatusBadge status={budget.status} /></View>
      <View style={styles.metrics}><SummaryMetricCard label="Pagu" value={total} icon="wallet" accentColor={palette.primary} currency compactCurrency /><SummaryMetricCard label="Realisasi" value={realization} icon="trending.up" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label={remaining >= 0 ? 'Sisa anggaran' : 'Over budget'} value={Math.abs(remaining)} icon="layers" accentColor={remaining < 0 ? palette.danger : palette.info} currency compactCurrency /><SummaryMetricCard label="Realisasi (%)" value={`${realizationPercentage.toFixed(1)}%`} icon="trending.up" accentColor={palette.info} /></View>
      <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Alokasi anggaran</Text>
      {budget.allocations?.length ? <View style={styles.allocations}>{budget.allocations.map((allocation) => <BudgetAllocationCard key={allocation.id} allocation={allocation}><View style={styles.items}>{allocation.items?.map((item, index) => <BudgetItemCard key={item.id} item={item} categoryStart={index > 0 && allocation.items[index - 1]?.expense_category_id !== item.expense_category_id} onPress={() => router.push(`/dashboard/company/keuangan/anggaran/budget-item/${item.id}` as any)} />)}</View></BudgetAllocationCard>)}</View> : <AppEmptyState title="Belum ada alokasi" description="Anggaran ini belum memiliki rincian alokasi." />}
      <Text style={[styles.total, { color: tokens.textSoft }]}>Nilai anggaran {formatBudgetCurrency(total)}</Text>
    </> : <AppEmptyState title="Anggaran tidak ditemukan" description="Periksa kembali data anggaran yang dipilih." />}
    <AppConfirmDialog visible={finalizeDialogOpen} title="Finalisasi anggaran?" description="Anggaran draft akan dikirim ke status berikutnya sesuai aturan approval perusahaan." confirmLabel="Finalisasi" icon="publish" busy={finalizing} onClose={() => setFinalizeDialogOpen(false)} onConfirm={() => void finalize()} />
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} confirmLabel="OK" showCancelButton={false} tone={dialog?.tone ?? 'primary'} icon={dialog?.icon ?? 'info'} onClose={closeDialog} onConfirm={closeDialog} />
  </BudgetModuleLayout>;
}

const styles = StyleSheet.create({ stickyAction: { justifyContent: 'space-between', gap: 8 }, stickyLabel: { flex: 1, fontSize: 8, fontWeight: '700' }, stickyButton: { minHeight: 35, paddingHorizontal: 10 }, stickyButtonLabel: { fontSize: 9, lineHeight: 12, fontWeight: '800' }, stickyButtonsCard: { justifyContent: 'flex-end', paddingHorizontal: 8 }, stickyButtons: { width: '100%', flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }, compactButton: { flex: 1, minHeight: 32, paddingHorizontal: 7, borderRadius: 7 }, compactButtonLabel: { fontSize: 9, lineHeight: 12, fontWeight: '800' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8 }, header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }, nameBlock: { flex: 1, gap: 3 }, title: { fontSize: 13, fontWeight: '900' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, sectionTitle: { fontSize: 11, fontWeight: '900', marginTop: 3 }, allocations: { gap: 8 }, items: { gap: 0, marginLeft: 37 }, total: { fontSize: 8, textAlign: 'right' } });
