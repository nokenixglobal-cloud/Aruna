//================================================================
//apps\mobile\src\components\dashboard\BusinessDashboardScreen.tsx
//================================================================
import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { API_ORIGIN, fetchCompanyDashboardProfile, fetchDashboardSummary, fetchPublicStoreProfile, type CompanyDashboardProfile, type CompanyUnit, type DashboardSummary } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { fetchPendingCartCount } from '@/features/marketplace/cart/services/cart.service';
import { fetchUnreadNotificationCount } from '@/features/marketplace/notifications/services/notifications.service';
import { fetchSidebarCompanyUnits } from '@/features/dashboard/services/dashboard-sidebar.service';
import { DashboardAccordionSection } from './DashboardAccordionSection';
import { DashboardActivityCard } from './DashboardActivityCard';
import { DashboardIndicatorList } from './DashboardIndicatorList';
import { DashboardOrderStatusCard } from './DashboardOrderStatusCard';
import { DashboardTrendCard } from './DashboardTrendCard';
import { DashboardUnitList } from './DashboardUnitList';
import { DashboardSidebarDrawer } from './DashboardSidebarDrawer';

type BusinessDashboardScreenProps = { kind: 'company' | 'context'; contextUuid: string };

const EMPTY_SUMMARY: DashboardSummary = {
  context: { contextUuid: '', scope: 'TENANT', tenantId: null, companyId: null, unitUuid: null },
  stats: [], activities: [], revenueTrend: [],
  receivable: { totalReceivable: 0, totalDp: 0, totalPaid: 0, outstanding: 0, transactionCount: 0, partialCount: 0 },
  profit: { revenue: 0, costOfGoodsSold: 0, grossProfit: 0, grossMargin: 0, transactionCount: 0 },
  marketplace: { orderCount: 0, todayOrderCount: 0, paidOrderCount: 0, pendingPaymentCount: 0, cancelledOrderCount: 0, otherOrderCount: 0, paidOrderTotal: 0, revenueTrend: [] },
};

export function BusinessDashboardScreen({ kind, contextUuid }: BusinessDashboardScreenProps) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [units, setUnits] = useState<CompanyUnit[]>([]);
  const [companyIdentity, setCompanyIdentity] = useState<CompanyDashboardProfile | null>(null);
  const [storeName, setStoreName] = useState('');
  const [storeLogo, setStoreLogo] = useState('');
  const [storeTagline, setStoreTagline] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [headerCounts, setHeaderCounts] = useState({ cart: 0, notifications: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (!token || !contextUuid) return;
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const data = await fetchDashboardSummary(token, contextUuid);
      if (String(data.context.contextUuid) !== String(contextUuid)) throw new Error('Data yang diterima tidak sesuai dengan konteks dashboard.');
      if (kind === 'company' && data.context.scope !== 'COMPANY') throw new Error('Konteks ini bukan dashboard company.');
      setSummary(data);
      if (kind === 'company' || data.context.scope === 'UNIT') {
        const [company, sidebarUnits] = await Promise.all([
          fetchCompanyDashboardProfile(token).catch(() => null),
          fetchSidebarCompanyUnits(token).catch(() => null),
        ]);
        setCompanyIdentity(company);
        setUnits(sidebarUnits ?? company?.units ?? []);
      } else {
        setCompanyIdentity(null);
        setUnits([]);
      }
      if (data.context.scope === 'TENANT' || data.context.scope === 'UNIT') {
        const ownerType = data.context.scope === 'UNIT' ? 'unit' : 'tenant';
        const store = await fetchPublicStoreProfile(ownerType, contextUuid).catch(() => null);
        setStoreName(String(store?.name ?? ''));
        setStoreLogo(String(store?.logo_url || store?.seller_logo_url || store?.unit_logo || ''));
        setStoreTagline(String(store?.tagline || store?.seller_tagline || ''));
      } else {
        setStoreName('');
        setStoreLogo('');
        setStoreTagline('');
      }
      setLogoFailed(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ringkasan dashboard gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contextUuid, kind, token]);

  useEffect(() => { void load(); }, [load]);

  const scope = summary.context.scope;
  const isUnit = scope === 'UNIT';
  const isCompany = scope === 'COMPANY';
  const companyProfile = (companyIdentity ?? user?.company) as Record<string, unknown> | undefined;
  const unit = units.find((item) => String(item.unit_uuid) === contextUuid);
  const title = isCompany
    ? String(companyIdentity?.company_name || user?.company_name || user?.companyName || user?.nama_perusahaan || companyProfile?.company_name || 'Perusahaan Anda')
    : isUnit
      ? String(storeName || summary.context.unitName || summary.context.unit_name || unit?.unit_name || unit?.nama_unit || user?.unit_name || 'Unit usaha')
      : String(storeName || user?.tenant_name || user?.tenantName || 'Tenant');
  const statValue = (id: string) => summary.stats.find((item) => item.id === id)?.value ?? 0;
  const rawLogo = isCompany
    ? String(companyIdentity?.company_logo || user?.company_logo || companyProfile?.company_logo || companyProfile?.logo || '')
    : isUnit
      ? String(storeLogo || unit?.unit_logo || unit?.logo_unit || '')
      : storeLogo;
  const logoUri = isCompany
    ? resolveCompanyLogo(rawLogo)
    : isUnit
      ? resolveUnitLogo(rawLogo)
      : resolveDashboardImage(rawLogo);
  const tagline = isCompany
    ? String(companyIdentity?.tagline || companyProfile?.tagline || user?.company_tagline || '')
    : isUnit
      ? String(storeTagline || unit?.tagline || unit?.unit_tagline || '')
      : String(storeTagline || user?.tenant_tagline || '');
  const headerActions: Array<{ label: string; symbol: SymbolViewProps['name']; count: number; path: string }> = [
    { label: 'Keranjang', symbol: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }, count: headerCounts.cart, path: '/cart' },
    { label: 'Notifikasi', symbol: { ios: 'bell', android: 'notifications_none', web: 'notifications_none' }, count: headerCounts.notifications, path: '/notifications' },
  ];

  useEffect(() => {
    if (!token) { setHeaderCounts({ cart: 0, notifications: 0 }); return; }
    let active = true;
    const refreshCounts = async () => {
      const [cart, notifications] = await Promise.allSettled([fetchPendingCartCount(token), fetchUnreadNotificationCount(token)]);
      if (active) setHeaderCounts({ cart: cart.status === 'fulfilled' ? cart.value : 0, notifications: notifications.status === 'fulfilled' ? notifications.value : 0 });
    };
    void refreshCounts();
    const interval = setInterval(() => void refreshCounts(), 20000);
    return () => { active = false; clearInterval(interval); };
  }, [token]);

  useEffect(() => { setLogoFailed(false); }, [logoUri]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <AppPageHeader
        title={title}
        subtitle={tagline}
        titleColor={palette.primary}
        titleFontSize={12}
        subtitleFontSize={8}
        style={styles.topBar}
        leading={<Pressable accessibilityRole="button" accessibilityLabel="Buka menu dashboard" accessibilityState={{ expanded: sidebarOpen }} onPress={() => setSidebarOpen(true)} style={({ pressed }) => [styles.logoWrap, { opacity: pressed ? 0.72 : 1 }]}>
          {logoUri && !logoFailed
            ? <Image source={{ uri: logoUri }} accessibilityLabel={`Logo ${title}`} resizeMode="contain" onError={() => setLogoFailed(true)} style={styles.logo} />
            : <Text style={[styles.logoFallback, { color: palette.primary }]}>{title.trim().charAt(0).toUpperCase() || 'A'}</Text>}
        </Pressable>}
        trailing={<View style={styles.headerActions}>{headerActions.map((action) => (
          <Pressable
            key={action.label}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            onPress={() => router.push(action.path as any)}
            hitSlop={5}
            style={({ pressed }) => [styles.headerAction, { backgroundColor: pressed ? tokens.surfaceSoft : 'transparent' }]}
          >
            <SymbolView name={action.symbol} size={19} tintColor={tokens.textSoft} type="hierarchical" />
            {action.count > 0 && <View style={[styles.headerBadge, { backgroundColor: palette.danger }]}><Text style={styles.headerBadgeText}>{action.count > 99 ? '99+' : action.count}</Text></View>}
          </Pressable>
        ))}</View>}
      />

      <DashboardSidebarDrawer
        visible={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        scope={kind === 'company' || scope !== 'TENANT' ? 'company' : 'tenant'}
        contextUuid={contextUuid}
        title={title}
        logoUri={logoUri}
        units={units}
        activeUnitUuid={isUnit ? contextUuid : undefined}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={palette.primary} />}
      >
        {error ? (
          <AppCard padding={15} radius={5}>
            <Text style={[styles.errorTitle, { color: palette.danger }]}>Data dashboard belum dapat dimuat</Text>
            <Text style={[styles.errorText, { color: tokens.textSoft }]}>{error}</Text>
            <Pressable onPress={() => void load()} style={[styles.retry, { backgroundColor: palette.primary }]}>
              <Text style={styles.retryText}>Muat ulang</Text>
            </Pressable>
          </AppCard>
        ) : loading ? (
          <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Memuat ringkasan dashboard…</Text></View>
        ) : <>
          <View style={styles.sectionHeading}>
            <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Ringkasan usaha</Text>
            <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Ringkasan transaksi offline dan marketplace.</Text>
          </View>
          <View style={styles.metrics}>
            <SummaryMetricCard label="Transaksi offline" value={statValue('total_transactions')} icon="doc.text" accentColor={palette.primary} />
            <SummaryMetricCard label="Penjualan offline" value={statValue('total_sales')} icon="wallet" accentColor={palette.success} currency />
            <SummaryMetricCard label="Pesanan online" value={summary.marketplace.orderCount} icon="creditcard" accentColor={palette.info} />
            <SummaryMetricCard label="Pembayaran online" value={summary.marketplace.paidOrderTotal} icon="wallet" accentColor={palette.secondary} currency />
          </View>

          {!!summary.stats.length && <View style={styles.indicatorSection}>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Indikator utama</Text>
              <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>KPI ringkas untuk konteks usaha ini.</Text>
            </View>
            <AppCard padding={10} radius={5}>
              <DashboardIndicatorList items={summary.stats.slice(0, 4)} />
            </AppCard>
          </View>}

          {kind === 'company' && <DashboardAccordionSection title="Unit usaha" description="Buka ringkasan dashboard masing-masing unit" summary={`${units.length} unit`}>
            <DashboardUnitList units={units} />
          </DashboardAccordionSection>}

          <View style={styles.performanceSection}>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Performa Penjualan Offline</Text>
              <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Tren transaksi offline selama tujuh hari terakhir.</Text>
            </View>
            <DashboardTrendCard title="Nilai Penjualan Harian" subtitle="Ringkasan tujuh hari terakhir" points={summary.revenueTrend} />
          </View>

          <View style={styles.indicatorSection}>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Keuangan</Text>
              <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Ringkasan profit, margin, pembayaran, dan piutang.</Text>
            </View>
            <AppCard padding={10} radius={5}>
              <DashboardIndicatorList items={[
                { id: 'finance-revenue', label: 'Omzet', value: summary.profit.revenue, currency: true },
                { id: 'finance-cogs', label: 'Harga pokok penjualan', value: summary.profit.costOfGoodsSold, currency: true },
                { id: 'finance-gross-profit', label: 'Profit kotor', value: summary.profit.grossProfit, currency: true },
                { id: 'finance-margin', label: 'Margin kotor', value: `${summary.profit.grossMargin.toFixed(1)}%` },
                { id: 'finance-profit-transactions', label: 'Transaksi profit', value: summary.profit.transactionCount },
                { id: 'finance-receivable', label: 'Total piutang', value: summary.receivable.totalReceivable, currency: true },
                { id: 'finance-outstanding', label: 'Sisa piutang', value: summary.receivable.outstanding, currency: true },
                { id: 'finance-paid', label: 'Pembayaran diterima', value: summary.receivable.totalPaid, currency: true },
                { id: 'finance-dp', label: 'Uang muka', value: summary.receivable.totalDp, currency: true },
                { id: 'finance-transactions', label: 'Transaksi piutang', value: summary.receivable.transactionCount },
                { id: 'finance-partial', label: 'Pembayaran sebagian', value: summary.receivable.partialCount },
              ]} />
            </AppCard>
          </View>

          <View style={styles.performanceSection}>
            <View style={styles.sectionHeading}>
              <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pesanan Marketplace</Text>
              <Text style={[styles.sectionDescription, { color: tokens.textSoft }]}>Komposisi status dan nilai pembayaran.</Text>
            </View>
            <DashboardOrderStatusCard summary={summary.marketplace} />
            <DashboardTrendCard title="Nilai Pembayaran Harian" subtitle="Pesanan dibayar · 7 hari terakhir" points={summary.marketplace.revenueTrend} />
          </View>

          <DashboardAccordionSection title="Aktivitas terbaru" description="Perubahan transaksi pada konteks ini" summary={`${Math.min(summary.activities.length, 8)} aktivitas`}>
            <DashboardActivityCard activities={summary.activities} />
          </DashboardAccordionSection>
        </>}
      </ScrollView>

      <MarketplaceFooter
        area="dashboard"
        isLoggedIn={Boolean(token)}
        user={user}
        onRefreshUser={() => { void refreshUser(); }}
        onHomePress={() => router.replace('/products')}
        onLoginPress={() => router.replace('/login')}
        onDashboardPress={() => undefined}
        onSystemDashboardPress={() => undefined}
        onChatPress={() => router.push('/chat')}
        onOpenStore={() => router.push('/tenant/open' as any)}
        onSignOut={() => void signOut()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14 },
  logoWrap: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: 25, height: 25 },
  logoFallback: { fontSize: 14, fontWeight: '800' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  headerAction: { width: 34, height: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  headerBadge: { position: 'absolute', top: 1, right: 0, minWidth: 15, height: 15, borderRadius: 8, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  headerBadgeText: { color: '#FFFFFF', fontSize: 8, lineHeight: 10, fontWeight: '800' },
  content: { padding: 12, paddingTop: 10, paddingBottom: 16, gap: 8 },
  sectionHeading: { marginTop: 3, marginBottom: 0 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  indicatorSection: { gap: 14 },
  performanceSection: { gap: 7 },
  sectionTitle: { fontSize: 14, fontWeight: '800' },
  sectionDescription: { fontSize: 9, lineHeight: 13, marginTop: 2 },
  loading: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 11 },
  errorTitle: { fontSize: 13, fontWeight: '800' },
  errorText: { fontSize: 11, marginTop: 5, lineHeight: 16 },
  retry: { alignSelf: 'flex-start', marginTop: 12, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 9 },
  retryText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
});

function resolveDashboardImage(value: string) {
  const image = value.trim();
  if (!image) return undefined;
  if (/^data:/i.test(image)) return image;
  if (/^https?:\/\//i.test(image)) {
    try {
      const parsed = new URL(image);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return image;
    } catch {
      return image;
    }
  }
  return `${API_ORIGIN}/${image.replace(/^\/+/, '')}`;
}

function resolveCompanyLogo(value: string) {
  const logo = value.trim();
  if (!logo) return undefined;
  if (/^(data:|blob:)/i.test(logo)) return logo;
  if (/^https?:\/\//i.test(logo)) {
    try {
      const parsed = new URL(logo);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return logo;
    } catch {
      return logo;
    }
  }
  if (/^\/?uploads\//i.test(logo)) return `${API_ORIGIN}/${logo.replace(/^\/+/, '')}`;
  if (logo.startsWith('/')) return `${API_ORIGIN}${logo}`;
  return `${API_ORIGIN}/uploads/company-logo/${logo}`;
}

function resolveUnitLogo(value: string) {
  const logo = value.trim();
  if (!logo) return undefined;
  if (/^(data:|blob:)/i.test(logo)) return logo;
  if (/^https?:\/\//i.test(logo)) {
    try {
      const parsed = new URL(logo);
      if (['localhost', '127.0.0.1', '0.0.0.0'].includes(parsed.hostname)) {
        return `${API_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
      }
      return logo;
    } catch {
      return logo;
    }
  }
  if (/^\/?uploads\//i.test(logo)) return `${API_ORIGIN}/${logo.replace(/^\/+/, '')}`;
  if (logo.startsWith('/')) return `${API_ORIGIN}${logo}`;
  return `${API_ORIGIN}/uploads/unit-logo/${logo}`;
}
