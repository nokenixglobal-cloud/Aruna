//==================================================================================
//apps\mobile\src\features\company\finance\budget\screens\BudgetItemDetailScreen.tsx
//==================================================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { BudgetModuleLayout, BudgetStatusBadge } from '../components';
import { fetchBudgetItem } from '../services/budget.service';
import { budgetPeriodLabel, formatBudgetCurrency } from '../utils/budget.utils';

export function BudgetItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    if (!token || !id) { setLoading(false); return () => { active = false; }; }
    setLoading(true); setError('');
    void fetchBudgetItem(token, id).then((data) => { if (active) setItem(data); }).catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Detail item gagal dimuat.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, token]);
  const total = Number(item?.budget_amount ?? 0);
  const realization = Number(item?.realization_total ?? 0);
  const remaining = Number(item?.remaining ?? total - realization);
  const realizationPercentage = total > 0 ? Math.min(100, Math.max(0, realization / total * 100)) : 0;
  return <BudgetModuleLayout title="Detail Item Anggaran" subtitle={item?.budget_name || 'Rincian pagu dan realisasi item.'} backToBudget stickyFooter={item ? <AppStickyActionCard style={styles.stickyAction}><Text style={[styles.stickyLabel, { color: tokens.textSoft }]}>Buka periode dan rincian anggaran</Text><AppButton title="Buka anggaran" variant="outline" size="small" textStyle={styles.stickyButtonLabel} onPress={() => router.push(`/dashboard/company/keuangan/anggaran/${item.budget_id}` as any)} style={styles.stickyButton} /></AppStickyActionCard> : undefined}>
    {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat item…</Text></View> : error ? <AppEmptyState title="Item tidak tersedia" description={error} /> : item ? <>
      <View style={styles.header}><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>{item.expense_type_name || 'Jenis pengeluaran'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{item.expense_category_name || 'Kategori'} · {item.allocation_name || 'Alokasi'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{budgetPeriodLabel(item.period_month, item.period_year)}</Text></View><BudgetStatusBadge status={item.budget_status} /></View>
      <View style={styles.metrics}><SummaryMetricCard label="Pagu" value={total} icon="wallet" accentColor={palette.primary} currency compactCurrency /><SummaryMetricCard label="Realisasi" value={realization} icon="trending.up" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label={remaining >= 0 ? 'Sisa anggaran' : 'Over budget'} value={Math.abs(remaining)} icon="layers" accentColor={remaining < 0 ? palette.danger : palette.info} currency compactCurrency /><SummaryMetricCard label="Realisasi (%)" value={`${realizationPercentage.toFixed(1)}%`} icon="trending.up" accentColor={palette.info} /></View>
      <View style={styles.details}><Detail label="Deskripsi jenis" value={item.expense_type_description || '—'} /><Detail label="Deskripsi kategori" value={item.expense_category_description || '—'} /><Detail label="Catatan" value={item.note || 'Tidak ada catatan'} /><Detail label="Nilai anggaran" value={formatBudgetCurrency(total)} /></View>
    </> : <AppEmptyState title="Item tidak ditemukan" description="Periksa kembali data item anggaran yang dipilih." />}
  </BudgetModuleLayout>;
}

function Detail({ label, value }: { label: string; value: string }) { const { tokens } = useTheme(); return <View style={styles.detail}><Text style={[styles.caption, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.detailValue, { color: tokens.foreground }]}>{value}</Text></View>; }
const styles = StyleSheet.create({ stickyAction: { justifyContent: 'space-between', gap: 8 }, stickyLabel: { flex: 1, fontSize: 8, fontWeight: '700' }, stickyButton: { minHeight: 35, paddingHorizontal: 10 }, stickyButtonLabel: { fontSize: 9, lineHeight: 12, fontWeight: '800' }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 7 }, caption: { fontSize: 8 }, header: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, copy: { flex: 1, gap: 4 }, title: { fontSize: 13, fontWeight: '900' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, details: { gap: 7 }, detail: { gap: 3, padding: 10, borderRadius: 8, backgroundColor: 'rgba(127,127,127,0.08)' }, detailValue: { fontSize: 10, fontWeight: '700' } });
