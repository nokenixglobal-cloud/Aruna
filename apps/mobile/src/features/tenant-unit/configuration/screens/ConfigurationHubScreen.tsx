//=====================================================================================
//apps\mobile\src\features\tenant-unit\configuration\screens\ConfigurationHubScreen.tsx
//=====================================================================================
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppModuleShortcutCard } from '@/components/ui/cards/AppModuleShortcutCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppPageHeader } from '@/components/ui/common/AppPageHeader';
import { MarketplaceFooter } from '@/components/marketplace/MarketplaceFooter';
import { getIcon } from '@/constants/icons';
import { useAuth } from '@/contexts/auth-context';
import { fetchCompanyDashboardMenus, fetchTenantDashboardMenus, type DashboardMenuItem } from '@/features/dashboard/services/dashboard-sidebar.service';
import { useTheme } from '@/theme';
import type { ConfigurationKey, ConfigurationScope } from '../types/configuration.types';
import { getConfigurationOverview } from '../services/configuration-overview.service';
import { isConfigurationAvailable } from '../utils/configuration.utils';

const FEATURES: Array<{ key: ConfigurationKey; label: string; description: string; icon: string; route: string }> = [
  { key: 'brands-product', label: 'Merek produk', description: 'Atur merek yang tersedia untuk katalog.', icon: 'tag', route: 'brands-product' },
  { key: 'cash-accounts', label: 'Akun kas & bank', description: 'Kelola akun penerimaan dan pembayaran tenant.', icon: 'wallet', route: 'cash-accounts' },
  { key: 'customer-types', label: 'Tipe pelanggan', description: 'Atur klasifikasi dan ketentuan pelanggan.', icon: 'users', route: 'customer-types' },
  { key: 'konfigurasi-produk', label: 'Kategori & jenis produk', description: 'Susun klasifikasi produk untuk usaha.', icon: 'grid', route: 'konfigurasi-produk' },
  { key: 'metode-pembayaran', label: 'Metode pembayaran', description: 'Kelola pilihan pembayaran tenant.', icon: 'creditcard', route: 'metode-pembayaran' },
  { key: 'payment', label: 'Akun pembayaran unit', description: 'Lihat akun dan metode yang ditautkan company.', icon: 'banknote', route: 'payment' },
  { key: 'pos-pricing', label: 'Harga & transaksi POS', description: 'Atur pajak, service charge, dan diskon.', icon: 'percent', route: 'pos-pricing' },
  { key: 'product-units', label: 'Satuan produk', description: 'Atur satuan yang dipakai pada katalog.', icon: 'ruler', route: 'product-units' },
  { key: 'showcases', label: 'Etalase', description: 'Kelompokkan produk berdasarkan etalase.', icon: 'store', route: 'showcases' },
  { key: 'warehouse', label: 'Gudang', description: 'Kelola lokasi dan kapasitas persediaan.', icon: 'warehouse', route: 'warehouse' },
];
type Props = { contextUuid: string; mode: 'TENANT' | 'UNIT'; contextName: string; companyId?: string | null };
export function ConfigurationHubScreen({ contextUuid, mode, contextName, companyId }: Props) {
  const { token, user, refreshUser, signOut } = useAuth(); const { palette, tokens } = useTheme(); const scope: ConfigurationScope = { contextUuid, mode, companyId };
  const [menus, setMenus] = useState<DashboardMenuItem[]>([]); const [summary, setSummary] = useState({ masterData: 0, customers: 0, operations: 0, payments: 0, active: 0 }); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { if (!token) return; setLoading(true); setError(''); const [menuResult, summaryResult] = await Promise.allSettled([mode === 'TENANT' ? fetchTenantDashboardMenus(token, contextUuid) : fetchCompanyDashboardMenus(token), getConfigurationOverview(token, scope)]); if (menuResult.status === 'fulfilled') setMenus(menuResult.value); if (summaryResult.status === 'fulfilled') setSummary(summaryResult.value); else setError(summaryResult.reason instanceof Error ? summaryResult.reason.message : 'Ringkasan konfigurasi belum dapat dimuat.'); setLoading(false); }, [companyId, contextUuid, mode, token]);
  useEffect(() => { void load(); }, [load]);
  const menuRoot = findConfigurationMenu(menus); const enabledKeys = new Set((menuRoot?.children ?? []).map((item: DashboardMenuItem) => slugFromMenu(item)).filter(Boolean));
  const scopedFeatures = FEATURES.filter((item) => isConfigurationAvailable(mode, item.key));
  const visibleFeatures = menuRoot?.children?.length ? scopedFeatures.filter((item) => enabledKeys.has(item.route) || enabledKeys.has(item.key)) : scopedFeatures;
  const back = () => router.canGoBack() ? router.back() : router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any);
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><AppPageHeader title="Konfigurasi Usaha" subtitle={`${contextName} · Preferensi operasional`} onBack={back} />
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.intro}><Text style={[styles.eyebrow, { color: palette.primary }]}>PUSAT KONFIGURASI</Text><Text style={[styles.title, { color: tokens.foreground }]}>Atur cara usaha berjalan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Data dasar, persediaan, produk, dan pembayaran tersedia dalam satu tempat.</Text></View>
      <View style={styles.metrics}><SummaryMetricCard label="Data produk" value={loading ? '—' : summary.masterData} icon="grid" accentColor={palette.primary} hint="Merek, kategori, satuan" /><SummaryMetricCard label="Tipe pelanggan" value={loading ? '—' : summary.customers} icon="users" accentColor={palette.info} hint="Klasifikasi pelanggan" /><SummaryMetricCard label="Operasional" value={loading ? '—' : summary.operations} icon="shippingbox" accentColor={palette.success} hint="Gudang & etalase" /><SummaryMetricCard label="Pembayaran" value={loading ? '—' : summary.payments} icon="creditcard" accentColor={palette.warning} hint="Akun dan metode" /></View>
      {!!error && <Text style={[styles.error, { color: palette.warning }]}>{error}</Text>}
      <View style={styles.sectionHeading}><View style={[styles.sectionMark, { backgroundColor: tokens.primarySoft }]}><Text style={{ color: palette.primary, fontSize: 13 }}>⌘</Text></View><View style={{ flex: 1 }}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Pintasan konfigurasi</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Pengaturan yang sesuai dengan scope {mode === 'TENANT' ? 'tenant' : 'unit usaha'}.</Text></View><Text style={[styles.sectionCount, { color: tokens.textSoft }]}>{visibleFeatures.length}</Text></View>
      {loading ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Menyusun ringkasan konfigurasi…</Text></View> : visibleFeatures.length ? <View style={styles.shortcuts}>{visibleFeatures.map((feature) => { const dbMenu = menuRoot?.children?.find((item: DashboardMenuItem) => [feature.route, feature.key].includes(slugFromMenu(item))); const label = String(dbMenu?.label || dbMenu?.name || feature.label); const description = String(dbMenu?.description || feature.description); const Icon = getIcon(dbMenu?.icon || feature.icon); return <AppModuleShortcutCard key={feature.key} title={label} description={description} iconNode={<Icon size={16} color={palette.primary} strokeWidth={1.8} />} onPress={() => router.push({ pathname: `/dashboard/[contextUuid]/unit-konfigurasi/${feature.route}`, params: { contextUuid, mode, contextName, companyId: companyId ?? '' } } as any)} />; })}</View> : <Text style={[styles.caption, { color: tokens.textSoft }]}>Belum ada pengaturan untuk scope ini.</Text>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace(`/dashboard/${encodeURIComponent(contextUuid)}` as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/(buyer)/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}
function slugFromMenu(item: DashboardMenuItem) { const identity = `${item.key ?? ''} ${item.route ?? ''} ${item.label ?? ''}`.toLowerCase(); const found = FEATURES.find((feature) => identity.includes(feature.route) || identity.includes(feature.key)); return found?.route ?? String(item.key ?? '').toLowerCase().replace(/_/g, '-'); }
function findConfigurationMenu(menus: DashboardMenuItem[]): DashboardMenuItem | null { for (const item of menus) { if (/unit-konfigurasi|konfigurasi-unit/.test(`${item.key ?? ''} ${item.route ?? ''}`.toLowerCase())) return item; if (item.children?.length) { const nested: DashboardMenuItem | null = findConfigurationMenu(item.children); if (nested) return nested; } } return null; }
const styles = StyleSheet.create({ safe: { flex: 1 }, content: { paddingHorizontal: 12, paddingTop: 12, paddingBottom: 22, gap: 11 }, intro: { gap: 3 }, eyebrow: { fontSize: 8, letterSpacing: 1, fontWeight: '900' }, title: { fontSize: 15, fontWeight: '900' }, caption: { fontSize: 8, lineHeight: 13 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 7 }, sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 }, sectionMark: { width: 31, height: 31, alignItems: 'center', justifyContent: 'center', borderRadius: 7 }, sectionTitle: { fontSize: 11, fontWeight: '900' }, sectionCount: { fontSize: 9, fontWeight: '800' }, shortcuts: { gap: 6 }, loading: { minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: 8 }, error: { fontSize: 9, fontWeight: '700' } });
