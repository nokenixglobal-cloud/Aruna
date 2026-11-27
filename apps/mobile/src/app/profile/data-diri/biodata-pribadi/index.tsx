import { useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { IdentityProgressStepper } from '@/components/profile/IdentityProgressStepper';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest } from '@/lib/api';
import { useTheme } from '@/theme';

type Profile = { full_name: string; phone: string; nik: string; tanggal_lahir: string; address: string; email?: string };
const empty: Profile = { full_name: '', phone: '', nik: '', tanggal_lahir: '', address: '', email: '' };

function display(value?: string) { return value?.trim() || 'Belum diisi'; }

function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return display(value);
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jayapura' }).format(new Date(year, month - 1, day));
}

export default function TenantProfileBasicsScreen() {
  const { token } = useAuth();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const requestedNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const { palette, tokens } = useTheme();
  const [profile, setProfile] = useState(empty);
  const [savedProfile, setSavedProfile] = useState(empty);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const profileComplete = useMemo(() =>
    profile.full_name.trim().length >= 2 &&
    profile.phone.replace(/\D/g, '').length >= 6 &&
    /^\d{16}$/.test(profile.nik) &&
    /^\d{4}-\d{2}-\d{2}$/.test(profile.tanggal_lahir) &&
    profile.address.trim().length >= 3,
  [profile]);

  useEffect(() => {
    let active = true;
    if (!token) { router.replace('/login'); return; }
    apiRequest<any>('/user/profile', token).then((value) => {
      if (!active) return;
      const loadedProfile = {
        full_name: value.full_name || value.nama_lengkap || '',
        phone: String(value.phone || value.no_hp || '').replace(/\D/g, ''),
        nik: String(value.nik || '').replace(/\D/g, '').slice(0, 16),
        tanggal_lahir: value.tanggal_lahir?.slice(0, 10) || '',
        address: value.address || value.alamat_rumah || '',
        email: value.email || '',
      };
      setProfile(loadedProfile);
      setSavedProfile(loadedProfile);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Biodata tidak dapat dimuat.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  const saveAndContinue = async () => {
    if (!token || !profileComplete) return;
    setSaving(true);
    setError('');
    try {
      await apiRequest('/user/profile', token, { method: 'PUT', body: JSON.stringify(profile) });
      setSavedProfile(profile);
      setEditing(false);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Biodata gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const continueToAddress = () => {
    const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '/tenant/open';
    router.replace({ pathname: '/profile/data-diri/alamat-pengiriman', params: { next: safeNext } } as any);
  };

  const backToSummary = () => {
    const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : '/tenant/open';
    router.replace({ pathname: '/profile/data-diri', params: { next: safeNext } } as any);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <IdentityProgressStepper activeStep="biodata" profileComplete={profileComplete} nextPath={requestedNext || '/tenant/open'} />
          <View style={styles.heading}>
            <Text style={[styles.eyebrow, { color: palette.primary }]}>STEP 2 · BIODATA PRIBADI</Text>
            <Text style={[styles.title, { color: tokens.foreground }]}>Biodata Pribadi</Text>
            <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Lengkapi biodata Buyer. Dokumen identitas usaha diminta terpisah saat mengajukan toko atau company.</Text>
          </View>
          {loading ? <ActivityIndicator color={palette.primary} /> : editing ? (
            <AppCard style={styles.card}>
              <View style={styles.summaryHeader}>
                <View style={styles.summaryHeadingCopy}>
                  <Text style={[styles.summaryTitle, { color: tokens.foreground }]}>Edit Biodata Pribadi</Text>
                  <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Perbarui data yang perlu dikoreksi.</Text>
                </View>
              </View>
              <AppTextInput label="Nama lengkap sesuai KTP" required value={profile.full_name} onChangeText={(full_name) => setProfile((current) => ({ ...current, full_name }))} placeholder="Nama sesuai identitas" autoCapitalize="words" density="compact" />
              <AppTextInput label="Nomor HP" required value={profile.phone} onChangeText={(phone) => setProfile((current) => ({ ...current, phone: phone.replace(/\D/g, '') }))} placeholder="Contoh: 081234567890" keyboardType="phone-pad" density="compact" />
              <AppTextInput label="NIK" required value={profile.nik} onChangeText={(nik) => setProfile((current) => ({ ...current, nik: nik.replace(/\D/g, '').slice(0, 16) }))} placeholder="16 digit" keyboardType="number-pad" maxLength={16} density="compact" helperText={`${profile.nik.length}/16 angka`} />
              <AppTextInput label="Tanggal lahir" required value={profile.tanggal_lahir} onChangeText={(tanggal_lahir) => setProfile((current) => ({ ...current, tanggal_lahir }))} placeholder="YYYY-MM-DD" density="compact" />
              <AppTextInput label="Alamat sesuai KTP" required value={profile.address} onChangeText={(address) => setProfile((current) => ({ ...current, address }))} placeholder="Alamat lengkap" multiline density="compact" />
              {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
            </AppCard>
          ) : (
            <AppCard style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <View style={styles.summaryHeadingCopy}>
                  <Text style={[styles.eyebrow, { color: palette.primary }]}>RINGKASAN BIODATA</Text>
                  <Text style={[styles.summaryTitle, { color: tokens.foreground }]}>{profile.full_name || 'Biodata Pribadi'}</Text>
                  {!!profile.email && <Text style={[styles.summaryEmail, { color: tokens.textSoft }]}>{profile.email}</Text>}
                </View>
                <AppButton title="Edit Data" size="small" variant="outline" onPress={() => { setEditing(true); setError(''); }}>
                  <View style={styles.buttonContent}><SymbolView name={{ ios: 'pencil', android: 'edit', web: 'edit' }} size={13} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>Edit Data</Text></View>
                </AppButton>
              </View>
              <View style={[styles.summaryDetails, { borderTopColor: tokens.border }]}>
                <View style={styles.summaryMetaLine}>
                  <Text style={[styles.summaryMeta, { color: tokens.textSoft }]}>Nomor HP <Text style={[styles.summaryValue, { color: tokens.foreground }]}>{display(profile.phone)}</Text></Text>
                  <Text style={[styles.summaryMeta, { color: tokens.textSoft }]}>NIK <Text style={[styles.summaryValue, { color: tokens.foreground }]}>{display(profile.nik)}</Text></Text>
                  <Text style={[styles.summaryMeta, { color: tokens.textSoft }]}>Lahir <Text style={[styles.summaryValue, { color: tokens.foreground }]}>{formatDate(profile.tanggal_lahir)}</Text></Text>
                </View>
                <View style={styles.summaryAddress}>
                  <SymbolView name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }} size={16} tintColor={palette.primary} />
                  <View style={styles.summaryHeadingCopy}>
                    <Text style={[styles.summaryLabel, { color: tokens.textSoft }]}>Alamat domisili</Text>
                    <Text style={[styles.summaryAddressText, { color: tokens.foreground }]}>{display(profile.address)}</Text>
                  </View>
                </View>
              </View>
              {!profileComplete && <Text style={[styles.incompleteHint, { color: palette.warning }]}>Biodata belum lengkap. Pilih Edit Data untuk melengkapi bagian yang masih kosong.</Text>}
            </AppCard>
          )}
        </ScrollView>
        {!loading && <AppStickyActionCard style={styles.sticky}>
          <View style={styles.stickyCopy}>
            <Text style={[styles.stickyTitle, { color: tokens.foreground }]}>{profileComplete ? 'Biodata siap dilanjutkan' : 'Lengkapi data wajib'}</Text>
            <Text style={[styles.stickyHint, { color: tokens.textSoft }]}>{editing ? 'Simpan perubahan untuk kembali ke ringkasan.' : profileComplete ? 'Tahap berikutnya: alamat pengiriman.' : 'Lengkapi biodata melalui Edit Data untuk mengaktifkan tombol lanjut.'}</Text>
          </View>
          <View style={styles.stickyActions}>
            <AppButton title={editing ? 'Batal' : 'Kembali'} size="small" variant="outline" disabled={saving} onPress={() => editing ? (setProfile(savedProfile), setEditing(false), setError('')) : backToSummary()} fullWidth style={styles.actionButton}>
              <View style={styles.buttonContent}><SymbolView name={{ ios: editing ? 'arrow.uturn.backward' : 'arrow.left', android: editing ? 'refresh' : 'arrow_back', web: editing ? 'refresh' : 'arrow_back' }} size={14} tintColor={palette.primary} /><Text style={[styles.outlineButtonText, { color: palette.primary }]}>{editing ? 'Batal' : 'Kembali'}</Text></View>
            </AppButton>
            <AppButton title={editing ? 'Simpan' : 'Lanjutkan'} size="small" disabled={!profileComplete || saving} loading={saving} onPress={() => void (editing ? saveAndContinue() : continueToAddress())} fullWidth style={styles.actionButton}>
              <View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>{editing ? 'Simpan' : 'Lanjutkan'}</Text><SymbolView name={{ ios: editing ? 'checkmark' : 'arrow.right', android: editing ? 'check' : 'arrow_forward', web: editing ? 'check' : 'arrow_forward' }} size={14} tintColor={palette.primaryForeground} /></View>
            </AppButton>
          </View>
        </AppStickyActionCard>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, padding: 15, gap: 14, paddingBottom: 18 },
  heading: { gap: 4, paddingHorizontal: 2 },
  eyebrow: { fontSize: 9, letterSpacing: 1.2, fontWeight: '800' },
  title: { fontSize: 21, fontWeight: '800' },
  subtitle: { fontSize: 11, lineHeight: 17 },
  card: { gap: 13 },
  summaryCard: { gap: 14 },
  summaryHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  summaryHeadingCopy: { flex: 1, minWidth: 0, gap: 3 },
  summaryTitle: { fontSize: 14, lineHeight: 19, fontWeight: '800' },
  summaryEmail: { fontSize: 10, lineHeight: 15 },
  summaryDetails: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, gap: 13 },
  summaryMetaLine: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 },
  summaryMeta: { fontSize: 9, lineHeight: 15 },
  summaryValue: { fontSize: 10, fontWeight: '700' },
  summaryAddress: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  summaryLabel: { fontSize: 9, fontWeight: '700' },
  summaryAddressText: { fontSize: 11, lineHeight: 17, fontWeight: '600' },
  incompleteHint: { fontSize: 10, lineHeight: 15, fontWeight: '600' },
  error: { fontSize: 11, lineHeight: 16 },
  sticky: { flex: 1, flexDirection: 'column', alignItems: 'stretch', gap: 8 },
  stickyCopy: { minWidth: 0, gap: 2 },
  stickyActions: { flexDirection: 'row', gap: 8 },
  actionButton: { flex: 1, minWidth: 0 },
  stickyTitle: { fontSize: 11, fontWeight: '800' },
  stickyHint: { fontSize: 9, lineHeight: 13 },
  buttonContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  buttonText: { fontSize: 10, fontWeight: '800' },
  outlineButtonText: { fontSize: 10, fontWeight: '800' },
});
