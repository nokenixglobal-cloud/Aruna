import { useCallback, useEffect, useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { IdentityProgressStepper } from '@/components/profile/IdentityProgressStepper';
import { useAuth } from '@/contexts/auth-context';
import { API_ORIGIN, apiRequest } from '@/lib/api';
import { useTheme } from '@/theme';

type Profile = { full_name?: string; email?: string; phone?: string; nik?: string; npwp?: string; tanggal_lahir?: string; tempat_lahir?: string; address?: string; alamat_rumah?: string; provinsi?: string; kabupaten?: string; kecamatan?: string; desa?: string };
type ShippingAddress = { id: string; label?: string; recipient_name?: string; phone?: string; address_line?: string; rt_rw?: string; village?: string; district?: string; city?: string; province?: string; postal_code?: string; delivery_notes?: string; is_primary?: boolean };

function complete(profile: Profile) {
  return Boolean(profile.full_name?.trim() && profile.full_name.trim().length >= 2 && (profile.phone || '').replace(/\D/g, '').length >= 6 && /^\d{16}$/.test((profile.nik || '').replace(/\D/g, '')) && profile.tanggal_lahir && (profile.address || profile.alamat_rumah || '').trim());
}
function imageUrl(path?: string) {
  return path ? (/^https?:\/\//i.test(path) ? path : `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`) : '';
}

export default function IdentityOverviewScreen() {
  const { token } = useAuth();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const requestedNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const { palette, tokens } = useTheme();
  const [profile, setProfile] = useState<Profile>({});
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    setLoading(true); setError('');
    try {
      const [profileResult, addressResult] = await Promise.all([
        apiRequest<any>('/user/profile', token),
        apiRequest<any>('/user/addresses', token),
      ]);
      const source = profileResult?.profile ?? profileResult?.data?.profile ?? profileResult?.data ?? profileResult ?? {};
      setProfile({
        ...source,
        full_name: source.full_name || source.nama_lengkap || source.nama || '',
        phone: source.phone || source.no_hp || '',
        nik: source.nik || source.NIK || '',
        tanggal_lahir: source.tanggal_lahir || source.birth_date || source.date_of_birth || '',
        address: source.address || source.alamat_rumah || source.alamat || source.address_line || '',
      });
      const addressRows = Array.isArray(addressResult) ? addressResult : addressResult?.data ?? [];
      setAddresses(addressRows);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ringkasan identitas tidak dapat dimuat.');
    } finally { setLoading(false); }
  }, [token]);

  useEffect(() => { void load(); }, [load]);

  const profileReady = useMemo(() => complete(profile), [profile]);
  const nextPath = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '/tenant/open';
  const primaryAddress = addresses.find((address) => address.is_primary) || addresses[0] || null;
  const addressComplete = Boolean(primaryAddress?.is_primary && primaryAddress.recipient_name?.trim() && primaryAddress.phone?.trim() && primaryAddress.address_line?.trim());

  const continueFlow = () => {
    router.push({ pathname: '/profile/data-diri/biodata-pribadi', params: { next: nextPath } } as any);
  };
  const actionTitle = 'Lanjutkan';

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <ScrollView contentContainerStyle={styles.content}>
      <IdentityProgressStepper activeStep="summary" profileComplete={profileReady} shippingAddressComplete={addressComplete} nextPath={nextPath} />
      <AppCard style={styles.card}>
        <View style={styles.headingRow}>
          <View style={[styles.iconBox, { backgroundColor: tokens.primarySoft }]}><SymbolView name={{ ios: 'person.text.rectangle', android: 'badge', web: 'badge' }} size={18} tintColor={palette.primary} /></View>
          <View style={styles.headingCopy}>
            <Text style={[styles.eyebrow, { color: palette.primary }]}>STEP 1 · RINGKASAN</Text>
            <Text style={[styles.title, { color: tokens.foreground }]}>Biodata & Alamat Pengiriman</Text>
            <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Periksa informasi kontak dan alamat yang digunakan saat berbelanja.</Text>
          </View>
        </View>
        {loading ? <ActivityIndicator color={palette.primary} /> : error ? <View style={styles.errorRow}><Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text><AppButton title="Coba lagi" size="small" onPress={() => void load()} /></View> : <>
          <View style={[styles.section, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}>
            <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Biodata Pribadi</Text><Text style={[styles.pill, { color: profileReady ? palette.success : palette.warning, backgroundColor: profileReady ? tokens.successSoft : tokens.surfaceSoft }]}>{profileReady ? 'Lengkap' : 'Perlu dilengkapi'}</Text></View>
            <Info label="Nama lengkap" value={profile.full_name} /><Info label="Email" value={profile.email} /><Info label="Nomor HP" value={profile.phone} /><Info label="NIK" value={profile.nik} /><Info label="Tempat, tanggal lahir" value={[profile.tempat_lahir, profile.tanggal_lahir?.slice(0, 10)].filter(Boolean).join(', ')} /><Info label="NPWP" value={profile.npwp} /><Info label="Alamat" value={profile.address || profile.alamat_rumah} /><Info label="Wilayah" value={[profile.desa, profile.kecamatan, profile.kabupaten, profile.provinsi].filter(Boolean).join(', ')} />
          </View>
          <View style={[styles.section, { borderColor: tokens.border, backgroundColor: tokens.surfaceSoft }]}>
            <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: tokens.foreground }]}>Alamat Pengiriman</Text><Text style={[styles.pill, { color: addressComplete ? palette.success : palette.warning, backgroundColor: addressComplete ? tokens.successSoft : tokens.surfaceSoft }]}>{addressComplete ? 'Alamat utama tersedia' : 'Belum tersedia'}</Text></View>
            {primaryAddress ? <>
              <Info label="Penerima" value={[primaryAddress.recipient_name, primaryAddress.phone].filter(Boolean).join(' · ')} />
              <Info label={primaryAddress.is_primary ? (primaryAddress.label || 'Alamat utama') : (primaryAddress.label || 'Alamat tersimpan')} value={[primaryAddress.address_line, primaryAddress.rt_rw, primaryAddress.village, primaryAddress.district, primaryAddress.city, primaryAddress.province, primaryAddress.postal_code].filter(Boolean).join(', ')} />
              {!!primaryAddress.delivery_notes && <Info label="Catatan kurir" value={primaryAddress.delivery_notes} />}
            </> : <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Alamat pengiriman utama belum dipilih.</Text>}
          </View>
        </>}
      </AppCard>
    </ScrollView>
    <AppStickyActionCard style={styles.sticky}>
      <View style={styles.stickyCopy}><Text style={[styles.stickyTitle, { color: tokens.foreground }]}>Tahap berikutnya: Biodata Pribadi</Text><Text style={[styles.stickyHint, { color: tokens.textSoft }]}>Periksa ringkasan, lalu lanjutkan untuk melengkapi atau memperbarui biodata.</Text></View>
      <AppButton title={actionTitle} size="small" disabled={loading || !!error} onPress={continueFlow}><View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>{actionTitle}</Text><SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={14} tintColor={palette.primaryForeground} /></View></AppButton>
    </AppStickyActionCard>
  </SafeAreaView>;
}

function Info({ label, value }: { label: string; value?: string | null }) {
  const { tokens } = useTheme();
  return <View style={styles.info}><Text style={[styles.infoLabel, { color: tokens.textSoft }]}>{label}</Text><Text style={[styles.infoValue, { color: tokens.foreground }]}>{value?.trim() || 'Belum diisi'}</Text></View>;
}
const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flexGrow: 1, padding: 15, gap: 14, paddingBottom: 20 }, card: { gap: 14 }, headingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 }, iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, headingCopy: { flex: 1, gap: 3 }, eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1 }, title: { fontSize: 15, fontWeight: '800' }, subtitle: { fontSize: 10, lineHeight: 15 }, section: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 12, gap: 9 }, sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }, sectionTitle: { fontSize: 12, fontWeight: '800', flex: 1 }, pill: { overflow: 'hidden', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4, fontSize: 8, fontWeight: '800' }, info: { gap: 2 }, infoLabel: { fontSize: 9 }, infoValue: { fontSize: 10, fontWeight: '700' }, errorRow: { gap: 10, alignItems: 'center' }, error: { fontSize: 10, textAlign: 'center' }, sticky: { flex: 1 }, stickyCopy: { flex: 1, minWidth: 0, gap: 2 }, stickyTitle: { fontSize: 11, fontWeight: '800' }, stickyHint: { fontSize: 9, lineHeight: 13 }, buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 5 }, buttonText: { fontSize: 10, fontWeight: '800' },
});
