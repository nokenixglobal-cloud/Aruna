//===============================================================
//apps\mobile\src\features\company\hr-payroll\HRPayrollScreen.tsx
//===============================================================
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export type HRPayrollSection = 'overview' | 'absensi-cuti' | 'bpjs-asuransi' | 'jabatan-struktur' | 'kontrak-dokumen' | 'laporan-hr' | 'manpower' | 'mutasi-karyawan' | 'payroll-gaji';

const SECTION_COPY: Record<HRPayrollSection, { title: string; description: string; icon: string; androidIcon: string }> = {
  overview: { title: 'HR & Payroll', description: 'Manajemen SDM, absensi, penggajian, dan kepatuhan ketenagakerjaan.', icon: 'users', androidIcon: 'groups' },
  'absensi-cuti': { title: 'Absensi & Cuti', description: 'Pantau kehadiran, izin, dan cuti karyawan.', icon: 'calendar.check', androidIcon: 'event_available' },
  'bpjs-asuransi': { title: 'BPJS & Asuransi', description: 'Pantau kepesertaan dan perlindungan karyawan.', icon: 'shield', androidIcon: 'verified_user' },
  'jabatan-struktur': { title: 'Jabatan & Struktur', description: 'Kelola posisi, jabatan, dan struktur organisasi.', icon: 'network', androidIcon: 'account_tree' },
  'kontrak-dokumen': { title: 'Kontrak & Dokumen', description: 'Pantau kontrak kerja dan dokumen kepegawaian.', icon: 'doc.text', androidIcon: 'description' },
  'laporan-hr': { title: 'Laporan HR', description: 'Tinjau ringkasan tenaga kerja dan aktivitas HR.', icon: 'trending.up', androidIcon: 'trending_up' },
  manpower: { title: 'Manpower', description: 'Kelola data karyawan dan kebutuhan tenaga kerja.', icon: 'users', androidIcon: 'groups' },
  'mutasi-karyawan': { title: 'Mutasi Karyawan', description: 'Catat perpindahan posisi atau unit karyawan.', icon: 'arrow.left.arrow.right', androidIcon: 'swap_horiz' },
  'payroll-gaji': { title: 'Payroll & Gaji', description: 'Tinjau penggajian dan ringkasan payroll perusahaan.', icon: 'wallet', androidIcon: 'account_balance_wallet' },
};

const SHORTCUTS: Exclude<HRPayrollSection, 'overview'>[] = ['manpower', 'mutasi-karyawan', 'jabatan-struktur', 'absensi-cuti', 'payroll-gaji', 'bpjs-asuransi', 'kontrak-dokumen', 'laporan-hr'];

const SUMMARY = [
  { label: 'Total Karyawan', value: '86', icon: 'users', tone: 'primary' },
  { label: 'Karyawan Aktif', value: '81', icon: 'briefcase', tone: 'success' },
  { label: 'Hadir Bulan Ini', value: '92%', icon: 'calendar.check', tone: 'info' },
  { label: 'Total Payroll', value: 1_800_000_000, icon: 'wallet', tone: 'warning', currency: true },
  { label: 'BPJS Aktif', value: '78', icon: 'shield', tone: 'success' },
  { label: 'Produktivitas', value: '+8%', icon: 'trending.up', tone: 'secondary' },
] as const;

const ALERTS = [
  '5 kontrak karyawan akan berakhir dalam 30 hari',
  '3 karyawan belum terdaftar BPJS Ketenagakerjaan',
  'Keterlambatan meningkat 4% dibanding bulan lalu',
];

export function HRPayrollScreen({ section }: { section: HRPayrollSection }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const current = SECTION_COPY[section];
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  const toneColor = { primary: palette.primary, success: palette.success, info: palette.info, warning: palette.warning, secondary: palette.secondary };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={section === 'overview' ? 'HR & Payroll' : current.title} subtitle="HR & Payroll · Company" onBack={() => router.replace((section === 'overview' ? '/dashboard' : '/dashboard/company/hr-payroll') as any)} backAccessibilityLabel={section === 'overview' ? 'Kembali ke dashboard company' : 'Kembali ke ringkasan HR & Payroll'} />
    <ScrollView contentContainerStyle={styles.content}>
      {section === 'overview' ? <>
        <View style={styles.sampleNotice}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={14} tintColor={palette.warning} /><Text style={[styles.sampleText, { color: tokens.textSoft }]}>Angka dan insight mengikuti contoh pada dashboard web.</Text></View>
        <View style={styles.metrics}>{SUMMARY.map((item) => <SummaryMetricCard key={item.label} label={item.label} value={item.value} icon={item.icon} accentColor={toneColor[item.tone]} currency={'currency' in item ? item.currency : false} compactCurrency={'currency' in item ? item.currency : false} />)}</View>
        <AppCard padding={13} radius={7} style={styles.alertCard}>
          <View style={styles.alertHeading}><View style={[styles.alertIcon, { backgroundColor: `${palette.warning}18` }]}><SymbolView name={{ ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' }} size={16} tintColor={palette.warning} /></View><View><Text style={[styles.alertTitle, { color: tokens.foreground }]}>Perhatian & Insight</Text><Text style={[styles.alertCaption, { color: tokens.textSoft }]}>Hal yang perlu ditinjau tim HR</Text></View></View>
          {ALERTS.map((item) => <View key={item} style={[styles.alertRow, { backgroundColor: tokens.surfaceSoft }]}><View style={[styles.alertDot, { backgroundColor: palette.warning }]} /><Text style={[styles.alertText, { color: tokens.textSoft }]}>{item}</Text></View>)}
        </AppCard>
        <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Menu HR & Payroll</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Pilih modul yang ingin dibuka.</Text></View>
        <View style={styles.shortcutList}>{SHORTCUTS.map((item) => <Shortcut key={item} section={item} />)}</View>
      </> : <AppCard padding={14} radius={7} style={styles.placeholder}>
        <View style={[styles.placeholderIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: current.icon as any, android: current.androidIcon as any, web: current.androidIcon as any }} size={20} tintColor={palette.primary} /></View>
        <Text style={[styles.placeholderTitle, { color: tokens.foreground }]}>{current.title}</Text>
        <Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>{current.description}</Text>
        <View style={[styles.placeholderNote, { borderColor: tokens.borderSoft }]}><Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>Halaman mobile untuk modul ini sudah disiapkan. Data karyawan dan proses HR akan disambungkan bertahap.</Text></View>
      </AppCard>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace('/dashboard' as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

function Shortcut({ section }: { section: Exclude<HRPayrollSection, 'overview'> }) {
  const { palette, tokens } = useTheme();
  const item = SECTION_COPY[section];
  return <Pressable onPress={() => router.push(`/dashboard/company/hr-payroll/${section}` as any)} style={({ pressed }) => [styles.shortcut, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.surface, borderColor: tokens.borderSoft }]}>
    <View style={[styles.shortcutIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: item.icon as any, android: item.androidIcon as any, web: item.androidIcon as any }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.shortcutCopy}><Text style={[styles.shortcutTitle, { color: tokens.foreground }]}>{item.title}</Text><Text numberOfLines={1} style={[styles.shortcutCaption, { color: tokens.textSoft }]}>{item.description}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth }, back: { width: 35, height: 35, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, headerCopy: { flex: 1, minWidth: 0 }, headerTitle: { fontSize: 13, fontWeight: '800' }, headerSubtitle: { fontSize: 9, marginTop: 1 },
  content: { padding: 13, paddingBottom: 24, gap: 10 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 9 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 13, fontWeight: '800' }, heroDescription: { fontSize: 9, lineHeight: 14 }, sampleNotice: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 3 }, sampleText: { fontSize: 9 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  alertCard: { gap: 8 }, alertHeading: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 2 }, alertIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, alertTitle: { fontSize: 11, fontWeight: '800' }, alertCaption: { fontSize: 8, marginTop: 2 }, alertRow: { minHeight: 34, flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 6 }, alertDot: { width: 6, height: 6, marginTop: 3, borderRadius: 3 }, alertText: { flex: 1, fontSize: 9, lineHeight: 14 }, sectionHead: { gap: 3, marginTop: 4 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 9 }, shortcutList: { gap: 7 }, shortcut: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7 }, shortcutIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, shortcutCopy: { flex: 1, minWidth: 0, gap: 2 }, shortcutTitle: { fontSize: 10, fontWeight: '700' }, shortcutCaption: { fontSize: 8 },
  placeholder: { alignItems: 'flex-start', gap: 8 }, placeholderIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, placeholderTitle: { fontSize: 13, fontWeight: '800' }, placeholderBody: { fontSize: 10, lineHeight: 16 }, placeholderNote: { alignSelf: 'stretch', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 9, marginTop: 4 },
});
