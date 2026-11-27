//=============================================================================
//apps\mobile\src\features\company\business-partners\BusinessPartnersScreen.tsx
//=============================================================================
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

export type BusinessPartnersSection = 'overview' | 'base-customers' | 'customer-types' | 'suppliers' | 'purchase-order' | 'vendor-contract';

const CONTENT: Record<BusinessPartnersSection, { title: string; description: string; icon: string }> = {
  overview: { title: 'Business Partners', description: 'Kelola Customer, Supplier/Vendor, Purchase Order, dan kontrak dalam satu ruang kerja company.', icon: 'handshake' },
  'base-customers': { title: 'Customer', description: 'Pusat data customer dari seluruh unit usaha dalam company.', icon: 'person.2' },
  'customer-types': { title: 'Tipe Customer', description: 'Kelompokkan customer berdasarkan tipe dan kebutuhan bisnis.', icon: 'square.grid.2x2' },
  suppliers: { title: 'Supplier & Vendor', description: 'Kelola data supplier dan vendor beserta informasi partner bisnis.', icon: 'truck.box' },
  'purchase-order': { title: 'Purchase Order', description: 'Kelola purchase order dan transaksi pembelian dengan supplier atau vendor.', icon: 'cart' },
  'vendor-contract': { title: 'Vendor Contract', description: 'Kelola kontrak kerja sama, masa berlaku, dan dokumen vendor.', icon: 'doc.text' },
};

const GROUPS = [
  { title: 'Customers', description: 'Data customer lintas unit usaha.', items: ['base-customers', 'customer-types'] as const },
  { title: 'Procurement', description: 'Supplier dan proses pembelian perusahaan.', items: ['suppliers', 'purchase-order'] as const },
  { title: 'Contracts', description: 'Dokumen dan masa kerja sama vendor.', items: ['vendor-contract'] as const },
];

const SAMPLE_ROWS: Record<Exclude<BusinessPartnersSection, 'overview'>, Array<{ title: string; detail: string; status: string }>> = {
  'base-customers': [{ title: 'Direktori customer', detail: 'Data customer dari seluruh unit usaha.', status: 'Customer' }, { title: 'Kontak & profil', detail: 'Informasi identitas dan kontak bisnis.', status: 'Profil' }],
  'customer-types': [{ title: 'Kategori customer', detail: 'Pengelompokan customer untuk kebutuhan transaksi.', status: 'Tipe' }],
  suppliers: [{ title: 'Direktori supplier', detail: 'Daftar supplier dan vendor company.', status: 'Partner' }, { title: 'Informasi kerja sama', detail: 'Kontak, layanan, dan data pendukung supplier.', status: 'Data' }],
  'purchase-order': [{ title: 'Daftar purchase order', detail: 'Ringkasan transaksi pembelian perusahaan.', status: 'Order' }, { title: 'Penerimaan barang', detail: 'Pantau status pemenuhan pesanan supplier.', status: 'Proses' }],
  'vendor-contract': [{ title: 'Kontrak vendor', detail: 'Daftar dokumen dan masa berlaku kerja sama.', status: 'Kontrak' }],
};

export function BusinessPartnersScreen({ section }: { section: BusinessPartnersSection }) {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  const content = CONTENT[section];
  if (!token || !user) return <Redirect href="/login" />;
  if (!hasUserScope(user, 'company')) return <Redirect href="/products" />;

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <AppPageHeader title={content.title} subtitle="Business Partners · Company" onBack={() => router.replace((section === 'overview' ? '/dashboard' : '/dashboard/company/business-partners') as any)} backAccessibilityLabel={section === 'overview' ? 'Kembali ke dashboard company' : 'Kembali ke ringkasan Business Partners'} />
    <ScrollView contentContainerStyle={styles.content}>
      {section === 'overview' ? <>
        <View style={styles.metrics}>
          <SummaryMetricCard label="Modul utama" value="4" icon="handshake" accentColor={palette.primary} />
          <SummaryMetricCard label="Kategori" value="3" icon="layers" accentColor={palette.info} />
        </View>
        {GROUPS.map((group) => <View key={group.title} style={styles.group}>
          <View style={styles.groupHeading}><Text style={[styles.groupTitle, { color: tokens.foreground }]}>{group.title}</Text><Text style={[styles.groupDescription, { color: tokens.textSoft }]}>{group.description}</Text></View>
          {group.items.map((item) => <Shortcut key={item} section={item} />)}
        </View>)}
      </> : <>
        <View style={[styles.note, { backgroundColor: tokens.primarySoft, borderColor: tokens.borderSoft }]}><SymbolView name={{ ios: 'info.circle', android: 'info', web: 'info' }} size={16} tintColor={palette.primary} /><Text style={[styles.noteText, { color: tokens.foreground }]}>Struktur halaman mengikuti modul web. Data daftar dan aksi pada halaman ini masih berupa contoh untuk tahap awal mobile.</Text></View>
        {(SAMPLE_ROWS[section] ?? []).map((row, index) => <AppCard key={`${section}-${index}`} padding={13} radius={7} style={styles.sample}>
          <View style={[styles.sampleIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: content.icon as any, android: 'business', web: 'business' }} size={17} tintColor={palette.primary} /></View>
          <View style={styles.sampleCopy}><Text style={[styles.sampleTitle, { color: tokens.foreground }]}>{row.title}</Text><Text style={[styles.sampleDetail, { color: tokens.textSoft }]}>{row.detail}</Text></View>
          <View style={[styles.pill, { backgroundColor: tokens.surfaceSoft }]}><Text style={[styles.pillText, { color: palette.primary }]}>{row.status}</Text></View>
        </AppCard>)}
      </>}
    </ScrollView>
    <MarketplaceFooter area="dashboard" isLoggedIn={Boolean(token)} user={user} onRefreshUser={() => { void refreshUser(); }} onHomePress={() => router.replace('/products')} onLoginPress={() => router.replace('/login')} onDashboardPress={() => router.replace('/dashboard' as any)} onSystemDashboardPress={() => undefined} onChatPress={() => router.push('/chat' as any)} onOpenStore={() => router.push('/tenant/open' as any)} onSignOut={() => void signOut()} />
  </SafeAreaView>;
}

function Shortcut({ section }: { section: Exclude<BusinessPartnersSection, 'overview'> }) {
  const { palette, tokens } = useTheme();
  const content = CONTENT[section];
  return <Pressable onPress={() => router.push(`/dashboard/company/business-partners/${section}` as any)} style={({ pressed }) => [styles.shortcut, { backgroundColor: pressed ? tokens.surfaceSoft : tokens.surface, borderColor: tokens.borderSoft }]}>
    <View style={[styles.shortcutIcon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: content.icon as any, android: section === 'suppliers' ? 'local_shipping' : 'business', web: section === 'suppliers' ? 'local_shipping' : 'business' }} size={17} tintColor={palette.primary} /></View>
    <View style={styles.shortcutCopy}><Text style={[styles.shortcutTitle, { color: tokens.foreground }]}>{content.title}</Text><Text numberOfLines={1} style={[styles.shortcutCaption, { color: tokens.textSoft }]}>{content.description}</Text></View>
    <SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={14} tintColor={tokens.textSoft} />
  </Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, header: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderBottomWidth: StyleSheet.hairlineWidth }, back: { width: 35, height: 35, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }, headerCopy: { flex: 1, minWidth: 0 }, headerTitle: { fontSize: 13, fontWeight: '800' }, headerSubtitle: { fontSize: 9, marginTop: 1 },
  content: { padding: 13, paddingBottom: 24, gap: 10 }, hero: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 14, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12 }, heroIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10 }, heroCopy: { flex: 1, gap: 3 }, heroTitle: { fontSize: 14, fontWeight: '800' }, heroDescription: { fontSize: 10, lineHeight: 15 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, group: { gap: 7, marginTop: 3 }, groupHeading: { gap: 2, marginBottom: 1 }, groupTitle: { fontSize: 13, fontWeight: '800' }, groupDescription: { fontSize: 9, lineHeight: 14 }, shortcut: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, borderWidth: StyleSheet.hairlineWidth, borderRadius: 8 }, shortcutIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, shortcutCopy: { flex: 1, minWidth: 0, gap: 2 }, shortcutTitle: { fontSize: 11, fontWeight: '700' }, shortcutCaption: { fontSize: 9 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: StyleSheet.hairlineWidth, padding: 11, borderRadius: 8 }, noteText: { flex: 1, fontSize: 10, lineHeight: 15 }, sample: { flexDirection: 'row', alignItems: 'center', gap: 9 }, sampleIcon: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 8 }, sampleCopy: { flex: 1, minWidth: 0, gap: 3 }, sampleTitle: { fontSize: 11, fontWeight: '800' }, sampleDetail: { fontSize: 9, lineHeight: 14 }, pill: { maxWidth: 100, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 5 }, pillText: { fontSize: 8, fontWeight: '800' },
});
