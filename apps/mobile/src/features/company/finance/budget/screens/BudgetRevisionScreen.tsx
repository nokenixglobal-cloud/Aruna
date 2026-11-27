//================================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetRevisionScreen.tsx
//================================================================================
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppSearchableSelect } from '@/components/ui/forms/AppSearchableSelect';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { AppTextArea } from '@/components/ui/forms/AppTextArea';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { AppConfirmDialog } from '@/components/ui/overlays/AppConfirmDialog';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BudgetModuleLayout } from '../components';
import { useBudgetList } from '../hooks';
import { fetchBudgetDetail, reviseBudget } from '../services/budget.service';
import type { Budget, BudgetFormAllocation } from '../types/budget.types';
import { budgetMonthKey, budgetPeriodLabel, budgetToFormAllocations, formatBudgetCurrency } from '../utils/budget.utils';

type BudgetDialogState = { title: string; description: string; tone?: 'primary' | 'danger' | 'success' | 'warning'; icon?: 'trash' | 'pause' | 'play' | 'publish' | 'withdraw' | 'calendar' | 'checkmark' | 'info' | 'warning'; onConfirm?: () => void };

export function BudgetRevisionScreen() {
  const { budgetId: requestedBudgetId } = useLocalSearchParams<{ budgetId?: string }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const workspace = useBudgetList(token);
  const [periodValue, setPeriodValue] = useState('');
  const [budgetId, setBudgetId] = useState(typeof requestedBudgetId === 'string' ? requestedBudgetId : '');
  const [budget, setBudget] = useState<Budget | null>(null);
  const [allocations, setAllocations] = useState<BudgetFormAllocation[]>([]);
  const [password, setPassword] = useState('');
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialog, setDialog] = useState<BudgetDialogState | null>(null);
  const showNotice = (title: string, description: string, tone: BudgetDialogState['tone'] = 'warning', icon: BudgetDialogState['icon'] = 'warning') => setDialog({ title, description, tone, icon });
  const closeDialog = () => { const action = dialog?.onConfirm; setDialog(null); action?.(); };
  const candidates = useMemo(() => workspace.budgets.filter((row) => row.status === 'active'), [workspace.budgets]);
  const periods = useMemo(() => {
    const unique = new Map<string, string>();
    candidates.forEach((row) => {
      const key = budgetMonthKey(row.period_year, row.period_month);
      if (row.period_year && row.period_month) unique.set(key, budgetPeriodLabel(row.period_month, row.period_year));
    });
    return [...unique.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([value, label]) => ({ value, label }));
  }, [candidates]);
  const budgetOptions = useMemo(() => candidates.filter((row) => budgetMonthKey(row.period_year, row.period_month) === periodValue), [candidates, periodValue]);
  const total = allocations.reduce((sum, allocation) => sum + allocation.categories.reduce((categorySum, category) => categorySum + category.items.reduce((itemSum, item) => itemSum + (Number(item.budget_amount) || 0), 0), 0), 0);

  useEffect(() => {
    if (typeof requestedBudgetId !== 'string') return;
    const requested = candidates.find((row) => row.id === requestedBudgetId);
    if (!requested) return;
    setPeriodValue(budgetMonthKey(requested.period_year, requested.period_month));
    setBudgetId(requested.id);
  }, [candidates, requestedBudgetId]);
  useEffect(() => { if (!periodValue && periods.length && !requestedBudgetId) setPeriodValue(periods[0].value); }, [periodValue, periods, requestedBudgetId]);
  useEffect(() => { if (budgetOptions.length && !budgetOptions.some((row) => row.id === budgetId)) setBudgetId(budgetOptions[0].id); }, [budgetId, budgetOptions]);
  useEffect(() => {
    let active = true;
    if (!token || !budgetId) { setBudget(null); setAllocations([]); return () => { active = false; }; }
    setLoadingDetail(true);
    void fetchBudgetDetail(token, budgetId).then((result) => { if (active) { setBudget(result); setAllocations(budgetToFormAllocations(result.allocations)); } }).catch((cause) => { if (active) setDialog({ title: 'Gagal memuat anggaran', description: cause instanceof Error ? cause.message : 'Coba pilih anggaran lain.', tone: 'danger', icon: 'info' }); }).finally(() => { if (active) setLoadingDetail(false); });
    return () => { active = false; };
  }, [budgetId, token]);

  const patchItem = (allocationId: string, categoryId: string, typeId: string, patch: { budget_amount?: string; note?: string }) => setAllocations((previous) => previous.map((allocation) => allocation.local_id !== allocationId ? allocation : ({ ...allocation, categories: allocation.categories.map((category) => category.category_id !== categoryId ? category : ({ ...category, items: category.items.map((item) => item.expense_type_id === typeId ? { ...item, ...patch } : item) })) })));
  const submit = async () => {
    if (!token || !budgetId || !password.trim()) { showNotice('Password owner diperlukan', 'Masukkan password owner untuk mengonfirmasi revisi.'); return; }
    const payload = allocations.flatMap((allocation) => allocation.categories.flatMap((category) => category.items.filter((item) => Number(item.budget_amount) > 0).map((item) => ({ expense_category_id: item.expense_category_id, expense_type_id: item.expense_type_id, budget_amount: Number(item.budget_amount), note: item.note.trim() || null }))));
    if (!payload.length || total <= 0) { showNotice('Rincian belum diisi', 'Isi nominal lebih dari nol pada minimal satu item revisi.'); return; }
    setSaving(true);
    try { await reviseBudget(token, budgetId, password, payload); setDialog({ title: 'Revisi tersimpan', description: 'Draft revisi muncul di daftar Anggaran dan dapat dibuka untuk ditinjau.', tone: 'success', icon: 'checkmark', onConfirm: () => router.replace('/dashboard/company/keuangan/anggaran' as any) }); }
    catch (cause) { showNotice('Revisi gagal', cause instanceof Error ? cause.message : 'Anggaran tidak dapat direvisi.', 'danger', 'info'); }
    finally { setSaving(false); }
  };

  return <BudgetModuleLayout title="Revisi Anggaran" subtitle="Ubah nominal item dan simpan sebagai draft revisi." backToBudget stickyFooter={budget ? <AppStickyActionCard style={styles.stickyAction}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Total revisi</Text><Text style={[styles.stickyTotal, { color: palette.primary }]}>{formatBudgetCurrency(total)}</Text></View><AppButton title="Simpan revisi" size="small" loading={saving} disabled={!password.trim() || total <= 0} onPress={() => void submit()} style={styles.stickyButton} /></AppStickyActionCard> : undefined}>
    {workspace.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{workspace.error}</Text> : null}
    <AppSearchableSelect label="Periode anggaran" value={periodValue} options={periods} onValueChange={setPeriodValue} placeholder="Pilih periode" emptyMessage="Tidak ada periode yang memiliki anggaran aktif." disabled={workspace.loading || !periods.length} />
    <AppSearchableSelect label="Pilih anggaran" value={budgetId} options={budgetOptions.map((row) => ({ value: row.id, label: row.name || 'Anggaran' }))} onValueChange={setBudgetId} placeholder="Pilih anggaran" emptyMessage="Tidak ada anggaran aktif pada periode ini." disabled={workspace.loading || !budgetOptions.length} />
    {workspace.loading || loadingDetail ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat rincian revisi…</Text></View> : budget ? <>
      <View style={[styles.budgetSummary, { borderBottomColor: tokens.borderSoft }]}><View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={16} tintColor={palette.primary} /></View><View style={styles.headerCopy}><Text style={[styles.title, { color: tokens.foreground }]}>{budget.name}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Nilai revisi {formatBudgetCurrency(total)}</Text></View></View>
      {allocations.length ? <View style={styles.groups}>{allocations.map((allocation) => {
        const allocationTotal = allocation.categories.reduce((sum, category) => sum + category.items.reduce((itemSum, item) => itemSum + (Number(item.budget_amount) || 0), 0), 0);
        return <View key={allocation.local_id} style={[styles.group, { borderBottomColor: tokens.borderSoft }]}>
          <View style={styles.allocationHeader}><View style={[styles.allocationIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.2', android: 'domain', web: 'domain' }} size={15} tintColor={palette.primary} /></View><View style={styles.headerCopy}><Text style={[styles.title, { color: tokens.foreground }]}>{allocation.name}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{allocation.categories.length} Kategori  |  {formatBudgetCurrency(allocationTotal)}</Text></View></View>
          <View style={styles.categories}>{allocation.categories.map((category) => {
            const categoryTotal = category.items.reduce((sum, item) => sum + (Number(item.budget_amount) || 0), 0);
            return <View key={category.category_id} style={[styles.category, { borderBottomColor: tokens.borderSoft }]}>
              <View style={styles.categoryHeader}><View style={[styles.categoryIcon, { backgroundColor: tokens.surfaceSoft }]}><SymbolView name={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }} size={13} tintColor={palette.primary} /></View><View style={styles.headerCopy}><Text style={[styles.categoryTitle, { color: tokens.foreground }]}>{category.category_name}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{category.items.length} Jenis  |  {formatBudgetCurrency(categoryTotal)}</Text></View></View>
              <View style={styles.types}>{category.items.map((item, index) => <View key={`${category.category_id}-${item.expense_type_id}`} style={[styles.item, { borderBottomColor: tokens.borderSoft }, index === category.items.length - 1 && styles.lastItem]}>
                <View style={styles.typeHeader}><View style={[styles.typeDot, { backgroundColor: palette.primary }]} /><Text style={[styles.itemTitle, { color: tokens.foreground }]}>{item.expense_type_name}</Text></View>
                <AppTextInput label="Nominal revisi" labelStyle={styles.fieldLabel} value={item.budget_amount ? Number(item.budget_amount).toLocaleString('id-ID') : ''} onChangeText={(value) => patchItem(allocation.local_id, category.category_id, item.expense_type_id, { budget_amount: value.replace(/[^\d]/g, '') })} keyboardType="number-pad" textAlign="right" placeholder="0" />
                <AppTextArea label="Catatan" labelStyle={styles.fieldLabel} value={item.note} onChangeText={(value) => patchItem(allocation.local_id, category.category_id, item.expense_type_id, { note: value })} minHeight={62} />
              </View>)}</View>
            </View>;
          })}</View>
        </View>;
      })}</View> : <AppEmptyState title="Tidak ada item revisi" description="Anggaran ini belum memiliki rincian yang bisa direvisi." />}
      <AppTextInput label="Password owner" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Konfirmasi dengan password owner" />
    </> : !workspace.loading && <AppEmptyState title="Pilih anggaran" description="Pilih anggaran aktif pada periode yang tersedia untuk meninjau item revisi." />}
    <AppConfirmDialog visible={Boolean(dialog)} title={dialog?.title ?? ''} description={dialog?.description ?? ''} confirmLabel="OK" showCancelButton={false} tone={dialog?.tone ?? 'primary'} icon={dialog?.icon ?? 'info'} onClose={closeDialog} onConfirm={closeDialog} />
  </BudgetModuleLayout>;
}

const styles = StyleSheet.create({ stickyAction: { justifyContent: 'space-between', paddingHorizontal: 9 }, stickyCopy: { flex: 1, gap: 2 }, stickyTotal: { fontSize: 11, fontWeight: '900' }, stickyButton: { minHeight: 35, paddingHorizontal: 10 }, loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8, lineHeight: 12 }, error: { fontSize: 9 }, budgetSummary: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottomWidth: StyleSheet.hairlineWidth }, sectionIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, headerCopy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, groups: { gap: 0 }, group: { gap: 4, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth }, allocationHeader: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7 }, allocationIcon: { width: 29, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, categories: { marginLeft: 14, marginTop: 2 }, category: { paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth }, categoryHeader: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6 }, categoryIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, categoryTitle: { fontSize: 9, fontWeight: '800' }, types: { marginLeft: 32, marginTop: 2 }, item: { gap: 5, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth }, lastItem: { borderBottomWidth: 0 }, typeHeader: { minHeight: 25, flexDirection: 'row', alignItems: 'center', gap: 6 }, typeDot: { width: 5, height: 5, borderRadius: 3 }, itemTitle: { flex: 1, fontSize: 9, fontWeight: '700' }, fieldLabel: { fontSize: 10, lineHeight: 14 } });
