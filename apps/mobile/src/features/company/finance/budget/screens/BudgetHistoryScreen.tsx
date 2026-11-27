//===============================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetHistoryScreen.tsx
//===============================================================================
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BudgetModuleLayout, BudgetStatusBadge } from '../components';
import { useBudgetList, useBudgetPeriods } from '../hooks';
import { fetchBudgetHistory } from '../services/budget.service';
import type { BudgetHistoryItem } from '../types/budget.types';
import { budgetMonthKey, budgetPeriodLabel, budgetTotal, formatBudgetCurrency } from '../utils/budget.utils';

export function BudgetHistoryScreen() {
  const { budgetId: requestedBudgetId } = useLocalSearchParams<{ budgetId?: string }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const budgetWorkspace = useBudgetList(token);
  const periodWorkspace = useBudgetPeriods(token);
  const [periodValue, setPeriodValue] = useState('');
  const [budgetId, setBudgetId] = useState(typeof requestedBudgetId === 'string' ? requestedBudgetId : '');
  const [history, setHistory] = useState<BudgetHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const periods = useMemo(() => {
    const map = new Map<string, string>();
    for (const period of periodWorkspace.periods) map.set(budgetMonthKey(period.year, period.month), period.label || budgetPeriodLabel(period.month, period.year));
    for (const budget of budgetWorkspace.budgets) map.set(budgetMonthKey(budget.period_year, budget.period_month), budgetPeriodLabel(budget.period_month, budget.period_year));
    return [...map.entries()].filter(([key]) => key).map(([value, label]) => ({ value, label })).sort((a, b) => b.value.localeCompare(a.value));
  }, [budgetWorkspace.budgets, periodWorkspace.periods]);
  const periodOptions = useMemo(() => {
    const now = new Date(); const maxKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return periods.filter((period) => { const [year, month] = period.value.split('-').map(Number); return year < now.getFullYear() || (year === now.getFullYear() && month <= now.getMonth() + 1); }).map((period) => ({ ...period, disabled: period.value > maxKey }));
  }, [periods]);
  const filteredBudgets = useMemo(() => {
    const [year, month] = periodValue.split('-').map(Number);
    return budgetWorkspace.budgets.filter((budget) => Number(budget.period_year) === year && Number(budget.period_month) === month);
  }, [budgetWorkspace.budgets, periodValue]);
  const selectedBudget = budgetWorkspace.budgets.find((budget) => budget.id === budgetId) ?? null;
  useEffect(() => {
    if (typeof requestedBudgetId !== 'string') return;
    const requested = budgetWorkspace.budgets.find((budget) => budget.id === requestedBudgetId);
    if (!requested) return;
    setPeriodValue(budgetMonthKey(requested.period_year, requested.period_month));
    setBudgetId(requested.id);
  }, [budgetWorkspace.budgets, requestedBudgetId]);
  useEffect(() => { if (!periodValue && periodOptions.length && !requestedBudgetId) setPeriodValue(periodOptions[0].value); }, [periodOptions, periodValue, requestedBudgetId]);
  useEffect(() => {
    if (!filteredBudgets.length) { setBudgetId(''); return; }
    if (filteredBudgets.some((budget) => budget.id === budgetId)) return;
    setBudgetId(typeof requestedBudgetId === 'string' && filteredBudgets.some((budget) => budget.id === requestedBudgetId) ? requestedBudgetId : filteredBudgets[0].id);
  }, [budgetId, filteredBudgets, requestedBudgetId]);
  useEffect(() => {
    let active = true;
    if (!token || !budgetId) { setHistory([]); return () => { active = false; }; }
    setLoadingHistory(true);
    void fetchBudgetHistory(token, budgetId).then((items) => { if (active) setHistory(items); }).catch(() => { if (active) setHistory([]); }).finally(() => { if (active) setLoadingHistory(false); });
    return () => { active = false; };
  }, [budgetId, token]);

  return <BudgetModuleLayout title="Riwayat Anggaran" subtitle="Telusuri versi dan perubahan anggaran per periode." backToBudget>
    {budgetWorkspace.loading || periodWorkspace.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat periode…</Text></View> : budgetWorkspace.error || periodWorkspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{budgetWorkspace.error || periodWorkspace.error}</Text> : <>
      <AppSearchableSelect label="Periode anggaran" value={periodValue} options={periodOptions} onValueChange={setPeriodValue} placeholder="Pilih periode" emptyMessage="Belum ada periode anggaran." />
      {periodValue ? <AppSearchableSelect label="Anggaran" value={budgetId} options={filteredBudgets.map((budget) => ({ value: budget.id, label: budget.name || 'Anggaran' }))} onValueChange={setBudgetId} placeholder="Pilih anggaran" emptyMessage="Tidak ada anggaran di periode ini." disabled={!filteredBudgets.length} /> : null}
      {!periodValue ? <AppEmptyState title="Belum ada periode" description="Periode anggaran akan muncul setelah tersedia." /> : !filteredBudgets.length ? <AppEmptyState title="Belum ada anggaran" description="Tidak terdapat anggaran pada periode yang dipilih." /> : selectedBudget ? <AppCard padding={10} radius={8} style={styles.summary}><View style={styles.summaryTop}><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{selectedBudget.name}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{budgetPeriodLabel(selectedBudget.period_month, selectedBudget.period_year)}</Text></View><BudgetStatusBadge status={selectedBudget.status} /></View><Text style={[styles.amount, { color: palette.primary }]}>{formatBudgetCurrency(budgetTotal(selectedBudget))}</Text></AppCard> : null}
      {budgetId ? <><Text style={[styles.heading, { color: tokens.foreground }]}>Versi tersimpan</Text>{loadingHistory ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat riwayat…</Text></View> : history.length ? <View style={styles.list}>{[...history].sort((a, b) => Number(b.version ?? 0) - Number(a.version ?? 0)).map((entry) => <AppCard key={entry.id} padding={10} radius={8} style={styles.historyCard}><View style={styles.summaryTop}><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{Number(entry.version ?? 0) === 0 ? 'Versi awal' : `Revisi ${entry.version}`}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{entry.name || selectedBudget?.name} · {budgetPeriodLabel(entry.period_month, entry.period_year)}</Text></View><BudgetStatusBadge status={entry.status} /></View><View style={styles.summaryTop}><Text style={[styles.amount, { color: palette.primary }]}>{formatBudgetCurrency(Number(entry.total_amount ?? 0))}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{entry.created_at ? new Date(entry.created_at).toLocaleDateString('id-ID') : ''}</Text></View><Text onPress={() => router.push(`/dashboard/company/keuangan/anggaran/riwayat/${entry.id}` as any)} style={[styles.open, { color: palette.primary }]}>Lihat versi</Text></AppCard>)}</View> : <AppEmptyState title="Riwayat belum tersedia" description="Riwayat versi anggaran ini belum tersedia." />}</> : null}
    </>}
  </BudgetModuleLayout>;
}

const styles = StyleSheet.create({ loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8 }, error: { fontSize: 9 }, summary: { gap: 6 }, summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 7 }, copy: { flex: 1, minWidth: 0, gap: 3 }, title: { fontSize: 10, fontWeight: '800' }, amount: { fontSize: 11, fontWeight: '900' }, heading: { fontSize: 11, fontWeight: '900', marginTop: 3 }, list: { gap: 7 }, historyCard: { gap: 8 }, open: { fontSize: 9, fontWeight: '800', textAlign: 'right' } });
