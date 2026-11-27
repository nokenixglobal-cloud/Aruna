//================================================================
//apps\mobile\src\features\company\finance\FinanceCenterScreen.tsx
//================================================================
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppModuleShortcutCard } from '@/components/ui/cards/AppModuleShortcutCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { fetchCompanyDashboardMenus, type DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import { getIcon } from '@/constants/icons';
import { useTheme } from '@/theme';

export type FinanceSection = 'overview' | 'anggaran' | 'aset-penyusutan' | 'hutang' | 'kas-bank' | 'laporan' | 'modal-investasi' | 'pajak-kewajiban' | 'pemasukan' | 'pengaturan' | 'pengeluaran' | 'permintaan-dana' | 'piutang';

const OVERVIEW_TITLE = 'Keuangan';

const SUMMARY = [
  { label: 'Saldo Kas', value: 3_200_000_000, icon: 'wallet', tone: 'success' },
  { label: 'Pendapatan', value: 5_600_000_000, icon: 'trending.up', tone: 'info' },
  { label: 'Beban Biaya', value: 3_900_000_000, icon: 'trending.down', tone: 'danger' },
  { label: 'Cashflow Bersih', value: 1_700_000_000, icon: 'arrow.left.arrow.right', tone: 'primary', sign: '+' },
  { label: 'Hutang', value: 1_100_000_000, icon: 'creditcard', tone: 'warning' },
  { label: 'Piutang', value: 860_000_000, icon: 'layers', tone: 'secondary' },
] as const;

export function FinanceCenterScreen({ section }: { section: FinanceSection }) {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const [menus, setMenus] = useState<DashboardMenuItem[]>([]);
  const [loadingMenus, setLoadingMenus] = useState(true);
  const [menuError, setMenuError] = useState('');
  const loadMenus = useCallback(async () => {
    if (!token) return;
    setLoadingMenus(true);
    setMenuError('');
    try {
      setMenus(await fetchCompanyDashboardMenus(token));
    } catch (error) {
      setMenus([]);
      setMenuError(error instanceof Error ? error.message : 'Menu keuangan gagal dimuat.');
    } finally {
      setLoadingMenus(false);
    }
  }, [token]);
  useEffect(() => { void loadMenus(); }, [loadMenus]);

  const financeMenu = useMemo(() => findFinanceMenu(menus), [menus]);
  const financeItems = useMemo(() => visibleMenuChildren(financeMenu?.children ?? []), [financeMenu]);
  const currentMenu = section === 'overview' ? null : findFinanceChild(financeItems, section);
  const currentTitle = section === 'overview' ? OVERVIEW_TITLE : menuLabel(currentMenu) || sectionTitle(section);
  const CurrentIcon = getIcon(currentMenu?.icon);
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;
  const toneColor = { success: palette.success, info: palette.info, danger: palette.danger, primary: palette.primary, warning: palette.warning, secondary: palette.secondary };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={currentTitle} subtitle="Keuangan · Company" onBack={() => router.replace((section === 'overview' ? '/dashboard' : '/dashboard/company/keuangan') as any)} backAccessibilityLabel={section === 'overview' ? 'Kembali ke dashboard company' : 'Kembali ke ringkasan Keuangan'} />
    <ScrollView contentContainerStyle={styles.content}>
      {section === 'overview' ? <>
        <View style={styles.sampleNotice}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={14} tintColor={palette.warning} /><Text style={[styles.sampleText, { color: tokens.textSoft }]}>Angka ringkasan ini mengikuti contoh pada dashboard web.</Text></View>
        <View style={styles.metrics}>{SUMMARY.map((item) => <SummaryMetricCard key={item.label} label={item.label} value={item.value} icon={item.icon} accentColor={toneColor[item.tone]} currency compactCurrency currencySign={'sign' in item ? item.sign : undefined} />)}</View>
        <AppCard padding={13} radius={7} style={styles.insightCard}>
          <View style={styles.insightHead}><View style={[styles.insightIcon, { backgroundColor: `${palette.warning}18` }]}><SymbolView name={{ ios: 'chart.line.uptrend.xyaxis', android: 'trending_up', web: 'trending_up' }} size={17} tintColor={palette.warning} /></View><View><Text style={[styles.insightTitle, { color: tokens.foreground }]}>Insight Keuangan</Text><Text style={[styles.insightCaption, { color: tokens.textSoft }]}>Ringkasan perkembangan kondisi keuangan</Text></View></View>
          {['Cashflow positif selama 3 bulan berturut-turut', 'Rasio hutang terhadap pendapatan berada di level aman', 'Pendapatan meningkat dibanding periode sebelumnya'].map((text) => <View key={text} style={[styles.insightRow, { backgroundColor: tokens.surfaceSoft }]}><View style={[styles.dot, { backgroundColor: palette.success }]} /><Text style={[styles.insightText, { color: tokens.textSoft }]}>{text}</Text></View>)}
        </AppCard>
        <View style={styles.sectionHead}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Menu Keuangan</Text><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Menu mengikuti pengaturan akses keuangan perusahaan.</Text></View>
        {loadingMenus ? <View style={styles.menuState}><ActivityIndicator color={palette.primary} /><Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Memuat menu keuangan…</Text></View> : menuError ? <Text accessibilityRole="alert" style={[styles.menuError, { color: palette.danger }]}>{menuError}</Text> : financeItems.length ? groupFinanceItems(financeItems).map(([groupName, items]) => <View key={groupName} style={styles.group}>
          <Text style={[styles.groupTitle, { color: tokens.foreground }]}>{groupName}</Text>
          {items.map((item) => { const Icon = getIcon(item.icon); const route = financeRoute(item); return <AppModuleShortcutCard key={String(item.id)} title={menuLabel(item) || 'Menu'} description={String(item.description ?? item.desc ?? '')} iconNode={<Icon size={16} color={palette.primary} strokeWidth={1.8} />} disabled={!route} onPress={() => { if (route) router.push(route as any); }} />; })}
        </View>) : <Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>{financeMenu ? 'Belum ada menu keuangan yang aktif untuk akun ini.' : 'Menu Keuangan belum tersedia untuk akun ini.'}</Text>}
      </> : <>
        <AppCard padding={14} radius={7} style={styles.placeholder}>
          <View style={[styles.placeholderIcon, { backgroundColor: tokens.primarySoft }]}><CurrentIcon size={20} color={palette.primary} strokeWidth={1.8} /></View>
          <Text style={[styles.placeholderTitle, { color: tokens.foreground }]}>{currentTitle}</Text>
          <Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>{String(currentMenu?.description ?? currentMenu?.desc ?? '')}</Text>
          <View style={[styles.placeholderNote, { borderColor: tokens.borderSoft }]}><Text style={[styles.placeholderBody, { color: tokens.textSoft }]}>Halaman mobile untuk modul ini sudah disiapkan. Data transaksi dan formulir mengikuti integrasi tahap berikutnya.</Text></View>
        </AppCard>
      </>}
    </ScrollView>
  </SafeAreaView>;
}

function menuIdentity(menu: DashboardMenuItem) {
  return `${menu.key ?? ''} ${menu.route ?? ''} ${menu.label ?? ''} ${menu.name ?? ''}`.toLocaleLowerCase('id-ID');
}

function findFinanceMenu(items: DashboardMenuItem[]): DashboardMenuItem | null {
  for (const item of items) {
    const route = String(item.route ?? '').split(/[?#]/, 1)[0].replace(/\/$/, '').toLocaleLowerCase('id-ID');
    const menuNames = [item.key, item.label, item.name].map((value) => String(value ?? '').trim().toLocaleLowerCase('id-ID'));
    if ((/\/keuangan$/.test(route) || menuNames.some((name) => /^(?:finance|keuangan)$/.test(name))) && item.children?.length) return item;
    const nested = findFinanceMenu(item.children ?? []);
    if (nested) return nested;
  }
  return null;
}

function visibleMenuChildren(items: DashboardMenuItem[]): DashboardMenuItem[] {
  return items.filter((item) => item.is_visible !== false && item.is_active !== false).sort((a, b) => Number(a.order_number ?? 0) - Number(b.order_number ?? 0));
}

function findFinanceChild(items: DashboardMenuItem[], section: Exclude<FinanceSection, 'overview'>): DashboardMenuItem | null {
  for (const item of items) {
    const identity = menuIdentity(item).replace(/_/g, '-');
    if (identity.includes(section)) return item;
    const nested = findFinanceChild(item.children ?? [], section);
    if (nested) return nested;
  }
  return null;
}

function menuLabel(item?: DashboardMenuItem | null) {
  return String(item?.label ?? item?.name ?? '').trim();
}

function sectionTitle(section: Exclude<FinanceSection, 'overview'>) {
  return section.split('-').map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : '').join(' ');
}

function groupFinanceItems(items: DashboardMenuItem[]) {
  const groups = new Map<string, DashboardMenuItem[]>();
  for (const item of items) {
    const group = String(item.group_name ?? '').trim() || 'Menu Keuangan';
    groups.set(group, [...(groups.get(group) ?? []), item]);
  }
  return [...groups.entries()];
}

function financeRoute(item: DashboardMenuItem) {
  const route = String(item.route ?? '').trim();
  if (!route) return null;
  const cleanRoute = route.replace(/[?#].*$/, '').replace(/\/$/, '');
  const companyPrefix = '/dashboard/company/keuangan';
  if (cleanRoute.startsWith(companyPrefix)) return cleanRoute;
  const financeIndex = cleanRoute.toLocaleLowerCase('id-ID').lastIndexOf('/keuangan');
  if (financeIndex >= 0) return `${companyPrefix}${cleanRoute.slice(financeIndex + '/keuangan'.length)}`;
  const lastSegment = cleanRoute.split('/').filter(Boolean).at(-1);
  return lastSegment ? `${companyPrefix}/${lastSegment}` : companyPrefix;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth }, back: { width: 35, height: 35, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, headerCopy: { flex: 1, minWidth: 0 }, headerTitle: { fontSize: 13, fontWeight: '800' }, headerSubtitle: { fontSize: 9, marginTop: 1 },
  content: { padding: 13, paddingBottom: 24, gap: 10 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 9 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 13, fontWeight: '800' }, heroDescription: { fontSize: 9, lineHeight: 14 }, sampleNotice: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 3 }, sampleText: { fontSize: 9 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, menuState: { minHeight: 84, alignItems: 'center', justifyContent: 'center', gap: 8 }, menuError: { fontSize: 9, lineHeight: 14 },
  insightCard: { gap: 8 }, insightHead: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 2 }, insightIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, insightTitle: { fontSize: 11, fontWeight: '800' }, insightCaption: { fontSize: 8, marginTop: 2 }, insightRow: { minHeight: 34, flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 9, paddingVertical: 8, borderRadius: 6 }, dot: { width: 6, height: 6, marginTop: 3, borderRadius: 3 }, insightText: { flex: 1, fontSize: 9, lineHeight: 14 }, sectionHead: { gap: 3, marginTop: 4 }, sectionTitle: { fontSize: 13, fontWeight: '800' }, sectionCaption: { fontSize: 9 }, group: { gap: 6, marginTop: 3 }, groupTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 1 }, groupIcon: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, groupTitle: { fontSize: 11, fontWeight: '800' },
  placeholder: { alignItems: 'flex-start', gap: 8 }, placeholderIcon: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, placeholderTitle: { fontSize: 13, fontWeight: '800' }, placeholderBody: { fontSize: 10, lineHeight: 16 }, placeholderNote: { alignSelf: 'stretch', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 9, marginTop: 4 },
});
