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
import { CashBankModuleLayout, CashBankAccountRow } from '../components';
import { useCashBankAccounts } from '../hooks';
import { formatCashBankCurrency } from '../utils/cash-bank.utils';

export function CashBankHomeScreen() {
  const { token } = useAuth(); const { palette, tokens } = useTheme(); const data = useCashBankAccounts(token);
  const cashTotal = data.accounts.filter((row) => row.type === 'KAS').reduce((sum, row) => sum + row.balance, 0);
  const bankTotal = data.accounts.filter((row) => row.type === 'BANK').reduce((sum, row) => sum + row.balance, 0);
  return <CashBankModuleLayout title="Kas & Bank" subtitle="Pantau saldo dan mutasi akun kas serta rekening bank." backToFinance onRefresh={() => void data.reload(true)} refreshing={data.refreshing} stickyFooter={<AppStickyActionCard style={styles.sticky}><AppButton title="Transfer Antar Akun" size="small" onPress={() => router.push('/dashboard/company/keuangan/kas-bank/transfer' as any)} style={styles.action}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }} size={13} tintColor={palette.primaryForeground} /><Text style={[styles.buttonLabel, { color: palette.primaryForeground }]}>Transfer</Text></View></AppButton><AppButton title="Akun Kas/Rekening" size="small" variant="outline" onPress={() => router.push('/dashboard/company/keuangan/pengaturan/cash-accounts' as any)} style={styles.action}><View style={styles.buttonContent}><SymbolView name={{ ios: 'gearshape', android: 'settings', web: 'settings' }} size={13} tintColor={palette.primary} /><Text style={[styles.buttonLabel, { color: palette.primary }]}>Akun</Text></View></AppButton></AppStickyActionCard>}>
    <View style={styles.metrics}><SummaryMetricCard label="Total Kas" value={cashTotal} icon="wallet" accentColor={palette.success} currency compactCurrency /><SummaryMetricCard label="Total Bank" value={bankTotal} icon="creditcard" accentColor={palette.info} currency compactCurrency /><SummaryMetricCard label="Total Saldo" value={cashTotal + bankTotal} icon="trending.up" accentColor={palette.primary} currency compactCurrency /><SummaryMetricCard label="Jumlah Akun" value={data.accounts.length} icon="layers" accentColor={palette.warning} /></View>
    {data.error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{data.error}</Text> : null}
    <AppCard padding={10} radius={8} style={styles.card}><View style={styles.heading}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'building.columns', android: 'account_balance', web: 'account_balance' }} size={16} tintColor={palette.primary} /></View><View style={styles.copy}><Text style={[styles.title, { color: tokens.foreground }]}>Daftar Akun</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Saldo tersedia dan mutasi per akun</Text></View></View>
      {data.loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat saldo kas dan bank…</Text></View> : data.accounts.length ? data.accounts.map((account) => <CashBankAccountRow key={account.id} account={account} onPress={() => router.push(`/dashboard/company/keuangan/kas-bank/${encodeURIComponent(account.id)}` as any)} />) : <AppEmptyState title="Belum ada akun kas atau bank" description="Tambahkan akun melalui menu Pengaturan Keuangan → Akun Kas/Rekening." actionLabel="Kelola akun" onAction={() => router.push('/dashboard/company/keuangan/pengaturan/cash-accounts' as any)} />}
    </AppCard>
    {!data.loading && data.accounts.length ? <AppCard padding={10} radius={8} style={styles.footer}><Text style={[styles.caption, { color: tokens.textSoft }]}>Saldo gabungan</Text><Text style={[styles.total, { color: palette.primary }]}>{formatCashBankCurrency(cashTotal + bankTotal)}</Text></AppCard> : null}
  </CashBankModuleLayout>;
}
const styles = StyleSheet.create({ sticky: { gap: 7, paddingHorizontal: 8 }, action: { flex: 1, minHeight: 35, paddingHorizontal: 8, borderRadius: 7 }, buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }, buttonLabel: { fontSize: 8, fontWeight: '800' }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, card: { gap: 5 }, heading: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(120,130,150,.18)' }, icon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, copy: { flex: 1, minWidth: 0, gap: 2 }, title: { fontSize: 10, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 12 }, loading: { minHeight: 90, alignItems: 'center', justifyContent: 'center', gap: 7 }, error: { fontSize: 9 }, footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, total: { fontSize: 10, fontWeight: '900' } });
