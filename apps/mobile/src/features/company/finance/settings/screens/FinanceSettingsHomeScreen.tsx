//=======================================================================================
//apps\mobile\src\features\company\finance\settings\screens\FinanceSettingsHomeScreen.tsx
//=======================================================================================
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppModuleShortcutCard } from '@/components/ui/cards/AppModuleShortcutCard';
import { useTheme } from '@/theme';
import { FinanceSettingsLayout } from '../shared/components/FinanceSettingsLayout';

const settingsMenu = [
  { route: 'cash-accounts', title: 'Akun Kas / Rekening', description: 'Kelola akun kas dan rekening transaksi perusahaan.', icon: { ios: 'wallet.bifold', android: 'account_balance_wallet', web: 'account_balance_wallet' } },
  { route: 'periode-akuntansi', title: 'Periode Akuntansi', description: 'Kelola tahun anggaran dan proses tutup buku.', icon: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' } },
  { route: 'income-categories', title: 'Kategori Pemasukan', description: 'Kelola kategori pemasukan perusahaan.', icon: { ios: 'arrow.down.circle', android: 'arrow_downward', web: 'arrow_downward' } },
  { route: 'expense-categories', title: 'Kategori Pengeluaran', description: 'Kelola kategori pengeluaran perusahaan.', icon: { ios: 'arrow.up.circle', android: 'arrow_upward', web: 'arrow_upward' } },
  { route: 'metode-pembayaran', title: 'Metode Pembayaran', description: 'Kelola metode pembayaran yang tersedia.', icon: { ios: 'creditcard', android: 'credit_card', web: 'credit_card' } },
  { route: 'limit-approval', title: 'Limit Approval', description: 'Atur batas transaksi menurut peran perusahaan.', icon: { ios: 'checkmark.shield', android: 'verified_user', web: 'verified_user' } },
  { route: 'tax-types', title: 'Jenis Pajak', description: 'Kelola kode dan tarif pajak perusahaan.', icon: { ios: 'percent', android: 'percent', web: 'percent' } },
] as const;

export function FinanceSettingsHomeScreen() {
  const { tokens } = useTheme();
  return <FinanceSettingsLayout title="Pengaturan Keuangan" subtitle="Konfigurasi akun, kategori, pembayaran, persetujuan, dan pajak.">
    <View style={styles.intro}><Text style={[styles.heading, { color: tokens.foreground }]}>Konfigurasi keuangan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pilih pengaturan yang ingin dikelola.</Text></View>
    <View style={styles.list}>{settingsMenu.map((item) => <AppModuleShortcutCard key={item.route} title={item.title} description={item.description} icon={item.icon} onPress={() => router.push(`/dashboard/company/keuangan/pengaturan/${item.route}` as any)} />)}</View>
  </FinanceSettingsLayout>;
}

const styles = StyleSheet.create({ intro: { gap: 3, paddingHorizontal: 2, marginBottom: 2 }, heading: { fontSize: 12, fontWeight: '900' }, caption: { fontSize: 9 }, list: { gap: 7 } });
