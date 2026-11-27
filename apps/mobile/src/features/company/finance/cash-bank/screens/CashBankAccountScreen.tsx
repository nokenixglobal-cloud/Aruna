import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppDatePicker } from '@/components/ui/forms/AppDatePicker';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CashBankModuleLayout, CashLedgerRow } from '../components';
import { useCashBankAccounts, useCashLedger } from '../hooks';
import { formatCashBankCurrency } from '../utils/cash-bank.utils';

export function CashBankAccountScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>(); const id = String(rawId ?? ''); const { token } = useAuth(); const { palette, tokens } = useTheme();
  const accounts = useCashBankAccounts(token); const [startDate, setStartDate] = useState(''); const [endDate, setEndDate] = useState(''); const ledger = useCashLedger(token, id, startDate || undefined, endDate || undefined);
  const account = accounts.accounts.find((row) => row.id === id); const totalIn = useMemo(() => ledger.entries.reduce((sum, row) => sum + row.amount_in, 0), [ledger.entries]); const totalOut = useMemo(() => ledger.entries.reduce((sum, row) => sum + row.amount_out, 0), [ledger.entries]);
  return <CashBankModuleLayout title={account?.name ?? 'Mutasi Akun'} subtitle={account?.type === 'BANK' ? 'Rekening bank · riwayat dan saldo' : 'Akun kas · riwayat dan saldo'} onRefresh={() => { void accounts.reload(true); void ledger.reload(true); }} refreshing={accounts.refreshing || ledger.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><View style={styles.stickyCopy}><Text style={[styles.caption, { color: tokens.textSoft }]}>Saldo saat ini</Text><Text style={[styles.amount, { color: palette.primary }]}>{formatCashBankCurrency(ledger.balance)}</Text></View><AppButton title="Transfer" size="small" onPress={() => router.push('/dashboard/company/keuangan/kas-bank/transfer' as any)} style={styles.action}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Transfer</Text></View></AppButton></AppStickyActionCard>}>
    {ledger.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{ledger.error}</Text> : null}
    <View style={styles.metrics}><SummaryMetricCard label="Saldo saat ini" value={ledger.balance} icon="wallet" accentColor={palette.primary} currency compactCurrency /><SummaryMetricCard label="Total masuk" value={totalIn} icon="trending.up" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label="Total keluar" value={totalOut} icon="trending.down" accentColor={palette.danger} currency compactCurrency /><SummaryMetricCard label="Jumlah mutasi" value={ledger.entries.length} icon="doc.text" accentColor={palette.info} /></View>
    <AppCard padding={10} radius={8} style={styles.card}><View style={styles.heading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_vert', web: 'swap_vert' }} size={15} tintColor={palette.primary} /></View><View style={styles.headingCopy}><Text style={[styles.title, { color: tokens.foreground }]}>Mutasi Akun</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Saring berdasarkan tanggal jika diperlukan</Text></View></View><View style={styles.filters}><AppDatePicker label="Dari tanggal" labelStyle={styles.label} value={startDate} onChange={setStartDate} /><AppDatePicker label="Sampai tanggal" labelStyle={styles.label} value={endDate} onChange={setEndDate} minDate={startDate || undefined} /></View>
      {ledger.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat mutasi…</Text></View> : ledger.entries.length ? ledger.entries.map((entry) => <CashLedgerRow key={entry.id} entry={entry} />) : <AppEmptyState title="Belum ada mutasi" description="Transaksi masuk, keluar, dan transfer akun akan tampil di sini." />}
    </AppCard>
  </CashBankModuleLayout>;
}
const styles = StyleSheet.create({ sticky: { gap: 8, paddingHorizontal: 9 }, stickyCopy: { flex: 1, gap: 2 }, caption: { fontSize: 8, lineHeight: 12 }, amount: { fontSize: 10, fontWeight: '900' }, action: { minHeight: 35, paddingHorizontal: 11, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 4 }, buttonLabel: { fontSize: 9, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, card: { gap: 7 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, icon: { width: 29, height: 29, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }, headingCopy: { flex: 1, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, filters: { gap: 5, paddingVertical: 5 }, label: { fontSize: 9 }, loading: { minHeight: 80, justifyContent: 'center', alignItems: 'center', gap: 7 }, error: { fontSize: 9 } });
