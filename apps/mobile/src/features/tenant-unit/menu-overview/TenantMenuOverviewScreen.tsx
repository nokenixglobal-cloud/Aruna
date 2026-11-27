//===============================================================================
//apps\mobile\src\features\tenant-unit\menu-overview\TenantMenuOverviewScreen.tsx
//===============================================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { AppModuleShortcutCard } from '@/components/ui/cards/AppModuleShortcutCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { getIcon } from '@/constants/icons';
import { useAuth } from '@/contexts/auth-context';
import { fetchTenantDashboardMenus, type DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import { fetchDashboardSummary } from '@/lib/api';
import { useTheme } from '@/theme';
import { RFQCenterScreen } from '@/features/rfq-center';
import { CONFIGURATION_KEYS, type ConfigurationKey } from '@/features/tenant-unit/configuration/types/configuration.types';

export function TenantMenuOverviewScreen({ contextUuid, menuKey }: { contextUuid?: string | string[]; menuKey?: string | string[] }) {
  const uuid = Array.isArray(contextUuid) ? contextUuid[0] : contextUuid;
  const key = Array.isArray(menuKey) ? menuKey[0] : menuKey;
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const [menu, setMenu] = useState<DashboardMenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !uuid || !key) { setLoading(false); return; }
    let active = true;
    setLoading(true);
    setError('');
    void Promise.all([fetchDashboardSummary(token, uuid), fetchTenantDashboardMenus(token, uuid)])
      .then(([summary, menus]) => {
        if (!active) return;
        if (summary.context.scope !== 'TENANT') throw new Error('Pintasan ini hanya tersedia pada dashboard tenant.');
        const found = menus.find((item) => String(item.key ?? item.id) === key);
        if (!found) throw new Error('Menu tidak ditemukan atau tidak tersedia untuk tenant ini.');
        setMenu(found);
      })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : 'Pintasan menu gagal dimuat.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [key, token, uuid]);

  if (!token || !user) return <Redirect href="/login" />;
  if (uuid && menu && isRFQMenu(menu, key)) {
    return <RFQCenterScreen section="overview" contextMode="TENANT" contextUuid={uuid} />;
  }

  const openMenu = (item: DashboardMenuItem) => {
    const route = String(item.route ?? '').replaceAll(':contextUuid', String(uuid)).replaceAll(':unitUuid', String(uuid)).replaceAll(':unitId', String(uuid));
    const cleanRoute = route.replace(/\?.*$/, '').replace(/\/$/, '');
    const configurationFeature = getConfigurationFeature(item);
    if (uuid && configurationFeature) {
      router.push({
        pathname: `/dashboard/[contextUuid]/unit-konfigurasi/${configurationFeature}`,
        params: {
          contextUuid: uuid,
          mode: 'TENANT',
          contextName: String(user?.tenant_name ?? user?.tenantName ?? 'Tenant'),
          companyId: String(user?.company_id ?? user?.company_uuid ?? ''),
        },
      } as any);
      return;
    }
    const supported = /^\/dashboard\/[^/]+\/(?:penjualan|customer|pesanan|pesanan-marketplace|transactions|inventory|products|rfq-center)(?:\/|$)/i.test(cleanRoute);
    if (supported) {
      router.push(route as any);
      return;
    }
    Alert.alert('Menu belum tersedia di mobile', `${item.label || item.name || 'Menu ini'} belum memiliki halaman mobile.`);
  };

  const goBack = () => { if (router.canGoBack()) router.back(); else router.replace(`/dashboard/${encodeURIComponent(String(uuid ?? ''))}` as any); };
  const title = String(menu?.label || menu?.name || 'Pintasan menu');
  const configurationOverview = Boolean(menu && isConfigurationMenu(menu, key));
  const menuItems = menu?.children ?? [];
  const nestedMenuCount = menuItems.filter((item) => Boolean(item.children?.length)).length;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={title} subtitle={configurationOverview ? 'Ringkasan dan pengaturan usaha Anda' : 'Pilih fitur yang ingin dibuka'} onBack={goBack} backAccessibilityLabel="Kembali ke dashboard tenant" />
    <ScrollView contentContainerStyle={styles.content}>
      {configurationOverview && !loading && !error && <>
        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Ringkasan konfigurasi</Text>
          <Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Atur data dasar dan preferensi operasional tenant.</Text>
        </View>
        <View style={styles.summaryGrid}>
          <SummaryMetricCard label="Fitur tersedia" value={menuItems.length} icon="grid" accentColor={palette.primary} hint="Bagian pengaturan utama" />
          <SummaryMetricCard label="Submenu lanjutan" value={nestedMenuCount} icon="layers" accentColor={palette.info} hint="Kelompok bertingkat" />
        </View>
        <View style={styles.sectionHeading}>
          <Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pintasan konfigurasi</Text>
          <Text style={[styles.sectionCaption, { color: tokens.textSoft }]}>Buka pengaturan yang ingin dikelola.</Text>
        </View>
      </>}
      {loading ? <View style={styles.state}><ActivityIndicator color={palette.primary} /><Text style={[styles.stateText, { color: tokens.textSoft }]}>Memuat pintasan…</Text></View>
        : error ? <View style={[styles.message, { backgroundColor: tokens.surface, borderColor: tokens.borderSoft }]}><Text style={[styles.messageText, { color: palette.danger }]}>{error}</Text></View>
          : menu?.children?.length ? menu.children.map((item) => {
            const Icon = getIcon(item.icon);
            return <AppModuleShortcutCard key={String(item.id)} title={String(item.label || item.name || 'Fitur')} description={String(item.description || 'Buka fitur ini')} iconNode={<Icon size={16} color={palette.primary} strokeWidth={1.8} />} onPress={() => openMenu(item)} />;
          }) : <View style={[styles.message, { backgroundColor: tokens.surface, borderColor: tokens.borderSoft }]}><Text style={[styles.messageText, { color: tokens.textSoft }]}>Belum ada submenu untuk bagian ini.</Text></View>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(`/dashboard/${encodeURIComponent(String(uuid ?? ''))}` as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { paddingHorizontal: 13, paddingTop: 12, paddingBottom: 20, gap: 7 }, summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }, sectionHeading: { gap: 2, marginTop: 2, marginBottom: 2 }, sectionTitle: { fontSize: 12, fontWeight: '800' }, sectionCaption: { fontSize: 9, lineHeight: 13 }, state: { minHeight: 140, alignItems: 'center', justifyContent: 'center', gap: 9 }, stateText: { fontSize: 11 }, message: { padding: 13, borderWidth: StyleSheet.hairlineWidth, borderRadius: 7 }, messageText: { fontSize: 11, lineHeight: 16 } });

function isRFQMenu(menu: DashboardMenuItem, menuKey?: string) {
  const identity = `${menuKey ?? ''} ${menu.key ?? ''} ${menu.label ?? ''} ${menu.name ?? ''} ${menu.route ?? ''}`;
  return /rfq|permintaan\s+penawaran|pusat\s+pengadaan/i.test(identity);
}

function isConfigurationMenu(menu: DashboardMenuItem, menuKey?: string) {
  const identity = `${menuKey ?? ''} ${menu.key ?? ''} ${menu.label ?? ''} ${menu.name ?? ''} ${menu.route ?? ''}`;
  return /konfigurasi|configuration|settings?/i.test(identity);
}

function getConfigurationFeature(item: DashboardMenuItem): ConfigurationKey | null {
  const identity = `${item.key ?? ''} ${item.label ?? ''} ${item.name ?? ''} ${item.route ?? ''}`.toLowerCase();
  const routeTail = String(item.route ?? '').split('?')[0].replace(/\/$/, '').split('/').pop()?.toLowerCase() ?? '';
  const routeFeature = CONFIGURATION_KEYS.find((feature) => feature === routeTail);
  if (routeFeature) return routeFeature;

  const aliases: Array<[ConfigurationKey, RegExp]> = [
    ['brands-product', /brands?[-_ ]?(?:product|produk)?|merek[-_ ]?produk/],
    ['cash-accounts', /cash[-_ ]?accounts?|akun[-_ ]?(?:kas|cash)(?:[-_ ]?(?:bank|tenant))?|kas[-_ ]?bank/],
    ['customer-types', /customer[-_ ]?types?|tipe[-_ ]?pelanggan/],
    ['konfigurasi-produk', /konfigurasi[-_ ]?produk|product[-_ ]?(?:categories|category|types|type)|kategori[-_ ]?produk|jenis[-_ ]?produk/],
    ['metode-pembayaran', /metode[-_ ]?pembayaran|payment[-_ ]?methods?/],
    ['payment', /akun[-_ ]?pembayaran|payment[-_ ]?accounts?|unit[-_ ]?payment/],
    ['pos-pricing', /pos[-_ ]?pricing|harga[-_ ]?(?:transaksi|pos)|pricing[-_ ]?pos/],
    ['product-units', /product[-_ ]?units?|satuan[-_ ]?produk/],
    ['showcases', /showcases?|etalase/],
    ['warehouse', /warehouses?|gudang/],
  ];
  return aliases.find(([, pattern]) => pattern.test(identity))?.[0] ?? null;
}
