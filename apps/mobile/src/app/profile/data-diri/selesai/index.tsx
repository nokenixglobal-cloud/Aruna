import { useCallback, useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { IdentityProgressStepper } from '@/components/profile/IdentityProgressStepper';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest } from '@/lib/api';
import { useTheme } from '@/theme';

export default function BuyerProfileCompleteScreen() {
  const { token } = useAuth();
  const { next: rawNext } = useLocalSearchParams<{ next?: string | string[] }>();
  const requestedNext = Array.isArray(rawNext) ? rawNext[0] : rawNext;
  const { palette, tokens } = useTheme();
  const [profileReady, setProfileReady] = useState(false);
  const [addressReady, setAddressReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const legacyCompletionPath = requestedNext?.split('?')[0] === '/profile/data-diri/verification';
  const nextPath = !legacyCompletionPath && requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '/tenant/open';

  const load = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    setLoading(true); setError('');
    try {
      const [profile, addressPayload] = await Promise.all([
        apiRequest<any>('/user/profile', token),
        apiRequest<any>('/user/addresses', token),
      ]);
      const profileData = profile?.profile ?? profile?.data?.profile ?? profile?.data ?? profile ?? {};
      setProfileReady(Boolean(
        String(profileData.full_name || profileData.nama_lengkap || '').trim().length >= 2 &&
        String(profileData.phone || profileData.no_hp || '').replace(/\D/g, '').length >= 6 &&
        /^\d{16}$/.test(String(profileData.nik || '').replace(/\D/g, '')) &&
        (profileData.tanggal_lahir || profileData.birth_date) &&
        String(profileData.address || profileData.alamat_rumah || '').trim(),
      ));
      const rows = Array.isArray(addressPayload) ? addressPayload : addressPayload?.data ?? [];
      const primary = rows.find((item: any) => item?.is_primary) || rows[0];
      setAddressReady(Boolean(primary?.is_primary && primary.recipient_name?.trim() && primary.phone?.trim() && primary.address_line?.trim()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ringkasan Buyer gagal dimuat.');
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const continueTo = useMemo(() => !profileReady
    ? { pathname: '/profile/data-diri/biodata-pribadi', params: { next: nextPath } }
    : !addressReady
      ? { pathname: '/profile/data-diri/alamat-pengiriman', params: { next: nextPath } }
      : nextPath as any, [addressReady, nextPath, profileReady]);
  const label = !profileReady ? 'Lengkapi Biodata' : !addressReady ? 'Pilih Alamat' : 'Lanjutkan';
  const backToAddress = () => router.replace({ pathname: '/profile/data-diri/alamat-pengiriman', params: { next: nextPath } } as any);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background}]}>
    <ScrollView contentContainerStyle={styles.content}>
      <IdentityProgressStepper activeStep="complete" profileComplete={profileReady} shippingAddressComplete={addressReady} nextPath={nextPath} />
      <AppCard style={styles.card}>
        <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={22} tintColor={palette.primary} /></View>
        <Text style={[styles.eyebrow, { color: palette.primary }]}>STEP 4 · SELESAI</Text>
        <Text style={[styles.title, { color: tokens.foreground }]}>Data Buyer siap digunakan</Text>
        <Text style={[styles.copy, { color: tokens.textSoft }]}>Biodata pribadi dan alamat pengiriman sudah tersimpan.</Text>
        {loading ? <ActivityIndicator color={palette.primary} /> : error ? <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text> : <View style={styles.summary}>
          <Summary title="Biodata Pribadi" value={profileReady ? 'Lengkap' : 'Perlu dilengkapi'} />
          <Summary title="Alamat Pengiriman" value={addressReady ? 'Alamat utama tersedia' : 'Belum dipilih'} />
        </View>}
      </AppCard>
      {!loading && !error && profileReady && addressReady ? <Pressable accessibilityRole="button" accessibilityLabel="Mulai bisnis Anda di Aruna" onPress={() => router.push(continueTo as any)}>
        <AppCard style={[styles.businessBanner, { backgroundColor: tokens.primarySoft, borderColor: tokens.border }]}>
          <View style={styles.bannerContent}>
            <View style={[styles.bannerIcon, { backgroundColor: palette.primary }]}><SymbolView name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }} size={21} tintColor={palette.primaryForeground} /></View>
            <View style={styles.bannerCopy}>
              <Text style={[styles.bannerEyebrow, { color: palette.primary }]}>PELUANG UNTUK ANDA</Text>
              <Text style={[styles.bannerTitle, { color: tokens.foreground }]}>Mulai bisnis Anda di Aruna</Text>
              <Text style={[styles.bannerDescription, { color: tokens.textSoft }]}>Buka toko untuk mulai menjual, atau daftarkan perusahaan untuk mengelola usaha dengan fitur yang lebih lengkap. Pilih jalur yang paling sesuai; data usaha dilengkapi pada tahap berikutnya.</Text>
              <View style={styles.businessOptions}>
                <View style={[styles.businessOption, { borderColor: tokens.border, backgroundColor: tokens.card }]}><SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={13} tintColor={palette.primary} /><Text style={[styles.optionText, { color: tokens.foreground }]}>Buka toko</Text></View>
                <View style={[styles.businessOption, { borderColor: tokens.border, backgroundColor: tokens.card }]}><SymbolView name={{ ios: 'building.2', android: 'business', web: 'business' }} size={13} tintColor={palette.primary} /><Text style={[styles.optionText, { color: tokens.foreground }]}>Daftarkan perusahaan</Text></View>
              </View>
            </View>
            <View style={[styles.bannerChevron, { borderColor: tokens.border, backgroundColor: tokens.card }]}><SymbolView name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} size={16} tintColor={palette.primary} /></View>
          </View>
        </AppCard>
      </Pressable> : !loading && !error ? <AppButton title={label} size="small" onPress={() => router.push(continueTo as any)}><View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>{label}</Text><SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={14} tintColor={palette.primaryForeground} /></View></AppButton> : null}
    </ScrollView>
    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Step 4 · Selesai</Text><Text style={[styles.stickyHint, { color: tokens.textSoft }]}>Kembali ke tahap sebelumnya jika ingin mengubah alamat pengiriman.</Text></View>
      <AppButton title="Kembali" size="small" variant="outline" disabled={loading} onPress={backToAddress}><View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={14} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Kembali</Text></View></AppButton>
    </AppStickyActionCard>
  </SafeAreaView>;
}

function Summary({ title, value }: { title: string; value: string }) {
  const { tokens } = useTheme();
  return <View style={[styles.summaryItem, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.border }]}><Text style={[styles.summaryTitle, { color: tokens.foreground }]}>{title}</Text><Text style={[styles.summaryValue, { color: tokens.textSoft }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, padding: 15, gap: 14, paddingBottom: 20 }, card: { alignItems: 'center', gap: 9, paddingVertical: 22 }, icon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }, eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2 }, title: { fontSize: 18, textAlign: 'center', fontWeight: '800' }, copy: { maxWidth: 320, fontSize: 11, lineHeight: 17, textAlign: 'center' }, summary: { width: '100%', gap: 8, marginTop: 7 }, summaryItem: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 11, gap: 3 }, summaryTitle: { fontSize: 11, fontWeight: '800' }, summaryValue: { fontSize: 10 }, error: { fontSize: 10, textAlign: 'center' }, businessBanner: { alignItems: 'stretch', borderWidth: StyleSheet.hairlineWidth }, bannerContent: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 }, bannerIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' }, bannerCopy: { flex: 1, minWidth: 0, gap: 5 }, bannerChevron: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, marginTop: 4 }, bannerEyebrow: { fontSize: 8, fontWeight: '800', letterSpacing: 1.1 }, bannerTitle: { fontSize: 15, fontWeight: '800' }, bannerDescription: { fontSize: 10, lineHeight: 15 }, businessOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 3 }, businessOption: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 5, borderRadius: 99, borderWidth: StyleSheet.hairlineWidth }, optionText: { fontSize: 9, fontWeight: '700' }, sticky: { flex: 1, flexDirection: 'column', alignItems: 'stretch', gap: 7 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 11, fontWeight: '800' }, stickyHint: { fontSize: 9, lineHeight: 13 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 5 }, buttonText: { fontSize: 10, fontWeight: '800' } });
