//================================================================
//apps\mobile\src\features\company\reports\ReportsCenterScreen.tsx
//================================================================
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

export type ReportsSection = 'overview' | 'sdm' | 'aset-fasilitas' | 'audit' | 'keuangan' | 'operasional' | 'pajak';

const SECTION_COPY: Record<ReportsSection, { title: string; description: string; icon: string; androidIcon: string }> = {
  overview: { title: 'Laporan', description: 'Ringkasan global keuangan, aset, operasional, SDM, dan audit perusahaan.', icon: 'chart.bar.xaxis', androidIcon: 'bar_chart' },
  sdm: { title: 'Laporan SDM', description: 'Tinjau ringkasan karyawan dan aktivitas sumber daya manusia.', icon: 'users', androidIcon: 'groups' },
  'aset-fasilitas': { title: 'Laporan Aset & Fasilitas', description: 'Pantau jumlah, nilai, kondisi, dan pergerakan aset perusahaan.', icon: 'shippingbox', androidIcon: 'inventory_2' },
  audit: { title: 'Laporan Audit', description: 'Tinjau aktivitas dan perubahan data yang tercatat di sistem.', icon: 'shield', androidIcon: 'verified_user' },
  keuangan: { title: 'Laporan Keuangan', description: 'Tinjau kondisi keuangan, arus kas, pendapatan, dan beban.', icon: 'wallet', androidIcon: 'account_balance_wallet' },
  operasional: { title: 'Laporan Operasional', description: 'Pantau aktivitas operasional lintas unit perusahaan.', icon: 'trending.up', androidIcon: 'trending_up' },
  pajak: { title: 'Laporan Pajak', description: 'Tinjau ringkasan pajak dan kewajiban perusahaan.', icon: 'doc.text', androidIcon: 'description' },
};

const SHORTCUTS: Exclude<ReportsSection, 'overview'>[] = ['keuangan', 'pajak', 'aset-fasilitas', 'sdm', 'audit', 'operasional'];
const METRICS = [
  { label: 'Keuangan', value: 'Stabil', icon: 'wallet', tone: 'success' },
  { label: 'Pajak', value: 'Terkontrol', icon: 'doc.text', tone: 'info' },
  { label: 'Aset', value: '128', icon: 'layers', tone: 'primary' },
  { label: 'SDM', value: '25', icon: 'users', tone: 'secondary' },
  { label: 'Operasional', value: 'Normal', icon: 'trending.up', tone: 'info' },
  { label: 'Audit', value: 'Aman', icon: 'shield', tone: 'success' },
] as const;

const REMINDERS = [
  'Laporan keuangan bulan berjalan belum dikunci',
  '2 aset perlu review depresiasi',
  'Audit internal dijadwalkan minggu ini',
];

export function ReportsCenterScreen({ section }: { section: ReportsSection }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const current = SECTION_COPY[section];
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  const toneColor = { primary: palette.primary, success: palette.success, info: palette.info, secondary: palette.secondary };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={section === 'overview' ? 'Reports' : current.title} subtitle="Reports · Company" onBack={() => router.replace((section === 'overview' ? '/dashboard' : '/dashboard/company/reports') as any)} backAccessibilityLabel={section === 'overview' ? 'Kembali ke dashboard company' : 'Kembali ke ringkasan Reports'} />
    <ScrollView contentContainerStyle={styles.content}>
      {section === 'overview' ? <>
        <View style={styles.sampleNotice}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={14} tintColor={palette.warning} /><Text style={[styles.sampleText, { color: tokens.textSoft }]}>Ringkasan dan pengingat ini mengikuti contoh di dashboard web.</Text></View>
        <View style={styles.metrics}>{METRICS.map((item) => <SummaryMetricCard key={item.label} label={item.label} value={item.value} icon={item.icon} accentColor={toneColor[item.tone]} />)}</View>
        <AppCard padding={13} radius={7} style={styles.reminderCard}>
          <View style={styles.reminderHead}><View style={[styles.reminderIcon, { backgroundColor: `${palette.warning}18` }]}><SymbolView name={{ ios: 'exclamationmark.triangle', android: 'warning', web: 'warning' }} size={16} tintColor={palette.warning} /></View><View><Text style={[styles.reminderTitle, { color: tokens.foreground }]}>Perhatian & Pengingat</Text><Text style={[styles.reminderCaption, { color: tokens.textSoft }]}>Agenda dan tindak lanjut laporan</Text></View></View>
          {REMINDERS.map((item) => <View key={item} style={[styles.reminderRow, { backgroundColor: tokens.surfaceSoft }]}><View style={[styles.dot, { backgroundColor: palette.warning }]} /><Text style={[styles.reminderText, { color: tokens.textSoft }]}>{item}</Text></View>)}
        </AppCard>
        <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Akses Cepat Laporan</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Pilih area laporan yang ingin dibuka.</Text></View>
        <View style={styles.shortcutList}>{SHORTCUTS.map((item) => <Shortcut key={item} section={item} />)}</View>
        <View style={[styles.sourceInfo, { borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'doc.text', android: 'description', web: 'description' }} size={14} tintColor={tokens.textSoft} /><Text style={[styles.sourceText, { color: tokens.textSoft }]}>Laporan lengkap akan mengikuti data dan histori dari modul terkait.</Text></View>
      </> : <AppCard padding={14} radius={7} style={styles.placeholder}>
        <View style={[styles.placeholderIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: current.icon as any, android: current.androidIcon as any, web: current.androidIcon as any }} size={20} tintColor={palette.primary} /></View>
        <Text style={[styles.placeholderTitle, { color: tokens.foreground }]}>{current.title}</Text>
        <Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>{current.description}</Text>
        <View style={[styles.placeholderNote, { borderColor: tokens.borderSoft }]}><Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>Halaman mobile ini disiapkan sebagai pintu masuk laporan. Filter periode, detail data, dan ekspor laporan akan dilengkapi bertahap.</Text></View>
      </AppCard>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace('/dashboard' as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

function Shortcut({ section }: { section: Exclude<ReportsSection, 'overview'> }) {
  const { palette, tokens } = useTheme();
  const item = SECTION_COPY[section];
  return <Pressable onPress={() => router.push(`/dashboard/company/reports/${section}` as any)} style={({ pressed }) => [styles.shortcut, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.surface, borderColor: tokens.borderSoft }]}>
    <View style={[styles.shortcutIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: item.icon as any, android: item.androidIcon as any, web: item.androidIcon as any }} size={16} tintColor={palette.primary} /></View>
    <View style={styles.shortcutCopy}><Text style={[styles.shortcutTitle, { color: tokens.foreground }]}>{item.title}</Text><Text numberOfLines={1} style={[styles.shortcutCaption, { color: tokens.textSoft }]}>{item.description}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth }, back: { width: 35, height: 35, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, headerCopy: { flex: 1, minWidth: 0 }, headerTitle: { fontSize: 13, fontWeight: '800' }, headerSubtitle: { fontSize: 9, marginTop: 1 },
  content: { padding: 13, paddingBottom: 24, gap: 10 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 9 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 13, fontWeight: '800' }, heroDescription: { fontSize: 9, lineHeight: 14 }, sampleNotice: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 3 }, sampleText: { fontSize: 9 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reminderCard: { gap: 8 }, reminderHead: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 2 }, reminderIcon: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, reminderTitle: { fontSize: 11, fontWeight: '800' }, reminderCaption: { fontSize: 8, marginTop: 2 }, reminderRow: { minHeight: 34, flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 6 }, dot: { width: 6, height: 6, marginTop: 3, borderRadius: 3 }, reminderText: { flex: 1, fontSize: 9, lineHeight: 14 }, sectionHead: { gap: 3, marginTop: 4 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 9 }, shortcutList: { gap: 7 }, shortcut: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7 }, shortcutIcon: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, shortcutCopy: { flex: 1, minWidth: 0, gap: 2 }, shortcutTitle: { fontSize: 10, fontWeight: '700' }, shortcutCaption: { fontSize: 8 }, sourceInfo: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 7, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 2, paddingTop: 8 }, sourceText: { flex: 1, fontSize: 8, lineHeight: 13 },
  placeholder: { alignItems: 'flex-start', gap: 8 }, placeholderIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, placeholderTitle: { fontSize: 13, fontWeight: '800' }, placeholderBody: { fontSize: 10, lineHeight: 16 }, placeholderNote: { alignSelf: 'stretch', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 9, marginTop: 4 },
});
