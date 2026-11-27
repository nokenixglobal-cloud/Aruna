//==================================================================================================
//apps\mobile\src\features\company\company-profile\overview\screens\CompanyProfileOverviewScreen.tsx
//==================================================================================================
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { SummaryMetricCard } from '@/components/ui/cards/SummaryMetricCard';
import { AppEmptyState } from '@/components/ui/common/AppEmptyState';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { CompanyProfilePageFrame } from '../../components/CompanyProfilePageFrame';
import { fetchCompanyProfileSummary, type CompanyProfileSummary } from '../services/company-profile-overview.service';

const EMPTY: CompanyProfileSummary = { company: null, units: [], assets: [], positions: [], warnings: [] };
const SECTIONS = [
  { key: 'identitas', title: 'Identitas Perusahaan', description: 'Nama, informasi, dan alamat resmi perusahaan.', icon: 'building.2', android: 'business' },
  { key: 'unit-usaha', title: 'Unit Usaha', description: 'Lihat dan kelola unit di bawah perusahaan.', icon: 'storefront', android: 'storefront' },
  { key: 'aset-fasilitas', title: 'Aset & Fasilitas', description: 'Ringkasan aset dan nilai perolehan perusahaan.', icon: 'shippingbox', android: 'inventory_2' },
  { key: 'struktur', title: 'Struktur Organisasi', description: 'Posisi, level, dan penanggung jawab.', icon: 'point.3.connected.trianglepath.dotted', android: 'account_tree' },
  { key: 'legalitas', title: 'Legalitas', description: 'Pantau masa berlaku dokumen perusahaan.', icon: 'checkmark.seal', android: 'verified' },
  { key: 'kepemilikan', title: 'Kepemilikan', description: 'Kelola data pemilik perusahaan.', icon: 'person.3', android: 'groups' },
  { key: 'dokumen', title: 'Dokumen Perusahaan', description: 'Arsip administratif, operasional, dan template dokumen.', icon: 'folder', android: 'folder' },
] as const;

export function CompanyProfileOverviewScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [summary, setSummary] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => {
    if (!token) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try { setSummary(await fetchCompanyProfileSummary(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Ringkasan Company Profile gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void load(); }, [load]);

  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/dashboard' as any); };
  const company = summary.company;
  const companyName = String(company?.company_name || company?.name || 'Profil perusahaan');
  const activeUnits = summary.units.filter((unit) => unit.is_active).length;
  const totalAssets = summary.assets.reduce((total, asset) => total + Number(asset.nilai_perolehan || 0), 0);

  return <CompanyProfilePageFrame title="Company Profile" subtitle={companyName} onBack={back} onRefresh={() => void load(true)} refreshing={refreshing}>
    {loading && !summary.company ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /><Text style={[styles.muted, { color: tokens.textSoft }]}>Memuat ringkasan perusahaan…</Text></View> : error && !summary.company ? <AppEmptyState icon={{ ios: 'building.2', android: 'business', web: 'business' }} title="Ringkasan belum tersedia" description={error} /> : <>
      <AppCard padding={14} radius={10} style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={20} tintColor={palette.primary} /></View>
        <View style={styles.heroCopy}><Text style={[styles.eyebrow, { color: palette.primary }]}>COMPANY INTELLIGENCE</Text><Text style={[styles.companyName, { color: tokens.foreground }]}>{companyName}</Text><Text style={[styles.heroDetail, { color: tokens.textSoft }]}>{String(company?.company_type_name || company?.company_type || 'Profil dan informasi perusahaan')}</Text></View>
      </AppCard>
      {!!error && <AppCard padding={10} radius={8} tone="soft"><Text style={[styles.error, { color: palette.danger }]}>{error}</Text></AppCard>}
      {summary.warnings.map((warning) => <AppCard key={warning} padding={10} radius={8} tone="soft"><Text style={[styles.muted, { color: tokens.textSoft }]}>{warning}</Text></AppCard>)}
      <View style={styles.metrics}>
        <SummaryMetricCard label="Unit usaha" hint={`${activeUnits} aktif`} value={summary.units.length} icon="layers" accentColor={palette.primary} />
        <SummaryMetricCard label="Aset tercatat" hint="Aset perusahaan" value={summary.assets.length} icon="shippingbox" accentColor={palette.info} />
        <SummaryMetricCard label="Struktur" hint="Posisi terdaftar" value={summary.positions.length} icon="network" accentColor={palette.success} />
        <SummaryMetricCard label="Nilai aset" hint="Perolehan" value={money(totalAssets)} icon="wallet" accentColor={palette.warning} />
      </View>
      <View style={styles.sectionIntro}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Kelola Company Profile</Text><Text style={[styles.muted, { color: tokens.textSoft }]}>Buka submenu untuk meninjau atau memperbarui informasi.</Text></View>
      <View style={styles.sectionList}>{SECTIONS.map((item) => <Pressable key={item.key} accessibilityRole="button" accessibilityLabel={`Buka ${item.title}`} onPress={() => router.push(`/dashboard/company/company-profile/${item.key}` as any)} style={({ pressed }) => [styles.sectionCard, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.card, borderColor: tokens.borderSoft }]}>
        <View style={[styles.sectionIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: item.icon as any, android: item.android as any, web: item.android as any }} size={17} tintColor={palette.primary} /></View>
        <View style={styles.sectionCopy}><Text style={[styles.sectionLabel, { color: tokens.foreground }]}>{item.title}</Text><Text numberOfLines={2} style={[styles.sectionDescription, { color: tokens.textSoft }]}>{item.description}</Text></View>
        <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={15} tintColor={tokens.textSoft} />
      </Pressable>)}</View>
    </>}
  </CompanyProfilePageFrame>;
}

function money(value: number) { return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number.isFinite(value) ? value : 0); }
const styles = StyleSheet.create({ loading: { flex: 1, minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 9 }, muted: { fontSize: 9, lineHeight: 14 }, error: { fontSize: 9, lineHeight: 14 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 10 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 11 }, heroCopy: { flex: 1, minWidth: 0, gap: 3 }, eyebrow: { fontSize: 8, fontWeight: '900', letterSpacing: 1 }, companyName: { fontSize: 15, lineHeight: 20, fontWeight: '900' }, heroDetail: { fontSize: 9, lineHeight: 13 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }, sectionIntro: { gap: 2, marginTop: 3 }, sectionTitle: { fontSize: 12, fontWeight: '900' }, sectionList: { gap: 6 }, sectionCard: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 }, sectionIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 9 }, sectionCopy: { flex: 1, minWidth: 0, gap: 3 }, sectionLabel: { fontSize: 10, fontWeight: '800' }, sectionDescription: { fontSize: 8, lineHeight: 11 } });
