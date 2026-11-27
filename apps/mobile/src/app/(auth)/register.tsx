//=======================================
//apps\mobile\src\app\(auth)\register.tsx
//=======================================

import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { PasswordInput } from '@/components/ui/forms/PasswordInput';
import { ThemeMenu } from '@/components/theme/ThemeMenu';
import { clearRegisterDraft, clearTermsMeta, loadRegisterDraft, loadTermsMeta, saveRegisterDraft, type RegisterDraft } from '@/lib/auth-flow-storage';
import { fetchSystemLogo, registerUser } from '@/lib/api';
import { useTheme } from '@/theme';

const emptyForm: RegisterDraft = { nama: '', email: '', no_hp: '', password: '', confirmPassword: '' };

export default function RegisterScreen() {
  const params = useLocalSearchParams<{ redirect?: string | string[] }>();
  const requestedRedirect = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
  const safeRedirect = requestedRedirect?.startsWith('/') && !requestedRedirect.startsWith('//') ? requestedRedirect : undefined;
  const { palette, tokens } = useTheme();
  const [form, setForm] = useState(emptyForm);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hydrating, setHydrating] = useState(true);
  const [error, setError] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSystemLogo().then((url) => { if (active) setLogo(url); }).catch(() => { if (active) setLogo(null); });
    return () => { active = false; };
  }, []);

  useFocusEffect(useCallback(() => {
    let active = true;
    Promise.all([loadRegisterDraft(), loadTermsMeta()]).then(([draft, meta]) => {
      if (!active) return;
      if (draft) setForm({ ...emptyForm, ...draft });
      setTermsAccepted(meta?.accepted === true && meta.confirmed === true);
    }).finally(() => { if (active) setHydrating(false); });
    return () => { active = false; };
  }, []));

  useEffect(() => {
    if (!hydrating) void saveRegisterDraft(form).catch(() => undefined);
  }, [form, hydrating]);

  const update = (field: keyof RegisterDraft, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const submit = async () => {
    if (!termsAccepted) {
      router.push('/user-terms');
      return;
    }
    if (!form.nama.trim() || !form.email.trim() || !form.no_hp.trim() || !form.password || !form.confirmPassword) {
      setError('Semua data wajib diisi.');
      return;
    }
    if (form.nama.trim().length > 150 || form.email.trim().length > 150 || form.no_hp.trim().length > 50) {
      setError('Nama maksimal 150 karakter, email 150 karakter, dan nomor HP 50 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Format email belum valid.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password dan konfirmasi password tidak sama.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await registerUser({ nama: form.nama, email: form.email, no_hp: form.no_hp, password: form.password });
      await Promise.all([clearRegisterDraft(), clearTermsMeta()]);
      router.replace(safeRedirect
        ? ({ pathname: '/login', params: { registered: '1', redirect: safeRedirect } } as any)
        : '/login?registered=1');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Terjadi kesalahan saat registrasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.main}>
          <View style={styles.themeMenu}><ThemeMenu /></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <View style={styles.brand}>
                {logo && !logoFailed ? <Image source={{ uri: logo }} resizeMode="contain" onError={() => setLogoFailed(true)} style={styles.logo} accessibilityLabel="Logo ARUNA" /> : <View style={[styles.logoFallback, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.logoLetter, { color: palette.primary }]}>A</Text></View>}
                <Text style={[styles.eyebrow, { color: palette.primary }]}>ARUNA · AKUN PENGGUNA</Text>
                <Text style={[styles.title, { color: tokens.foreground }]}>Buat akun baru</Text>
                <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Satu akun untuk memulai semua kemungkinan.</Text>
              </View>

              <AppCard padding={16} radius={18} style={styles.card}>
                {hydrating ? <View style={styles.loading}><ActivityIndicator color={palette.primary} /></View> : <>
                  {!!error && <View accessibilityRole="alert" style={[styles.errorBox, { backgroundColor: tokens.dangerSoft }]}><Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text></View>}
                  <View style={styles.fields}>
                    <AppTextInput label="Nama lengkap" required value={form.nama} onChangeText={(value) => update('nama', value)} maxLength={150} autoCapitalize="words" placeholder="Nama sesuai identitas" density="compact" />
                    <AppTextInput label="Email" required value={form.email} onChangeText={(value) => update('email', value)} maxLength={150} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" textContentType="emailAddress" placeholder="nama@email.com" density="compact" />
                    <AppTextInput label="Nomor HP" required value={form.no_hp} onChangeText={(value) => update('no_hp', value)} maxLength={50} keyboardType="phone-pad" textContentType="telephoneNumber" placeholder="08xxxxxxxxxx" density="compact" />
            <PasswordInput label="Password" required value={form.password} onChangeText={(value) => update('password', value)} autoComplete="new-password" placeholder="Minimal 8 karakter" density="compact" />
            <PasswordInput label="Konfirmasi password" required value={form.confirmPassword} onChangeText={(value) => update('confirmPassword', value)} autoComplete="new-password" placeholder="Ulangi password" density="compact" />
                  </View>

                  <AppButton title="DAFTAR" loading={loading} disabled={!termsAccepted} onPress={() => void submit()} fullWidth size="medium" style={styles.submit} />

                  <Pressable accessibilityRole="button" onPress={() => router.push('/user-terms')} style={[styles.termsLink, { borderColor: tokens.borderSoft, backgroundColor: tokens.surfaceSoft }]}>
                    <Text style={[styles.termsStatus, { color: termsAccepted ? palette.success : palette.warning }]}>{termsAccepted ? '✓' : '!'}</Text>
                    <Text style={[styles.termsText, { color: tokens.foreground }]}>{termsAccepted ? 'Syarat & ketentuan telah disetujui' : 'Baca dan setujui syarat & ketentuan'}</Text>
                    <Text style={[styles.chevron, { color: palette.primary }]}>›</Text>
                  </Pressable>
                </>}
              </AppCard>

              <View style={styles.loginRow}>
                <Text style={{ color: tokens.textSoft, fontSize: 12 }}>Sudah punya akun?</Text>
              <Pressable accessibilityRole="button" onPress={() => router.replace(safeRedirect
                ? ({ pathname: '/login', params: { redirect: safeRedirect } } as any)
                : '/login')}><Text style={{ color: palette.primary, fontSize: 12, fontWeight: '800' }}>Masuk</Text></Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  main: { flex: 1 },
  themeMenu: { position: 'absolute', zIndex: 2, top: 10, right: 14 },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingTop: 55, paddingBottom: 24 },
  content: { width: '100%', maxWidth: 480 },
  brand: { alignItems: 'center', marginBottom: 18 },
  logo: { width: 46, height: 46, marginBottom: 7 },
  logoFallback: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 13, marginBottom: 7 },
  logoLetter: { fontSize: 24, fontWeight: '900' },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  title: { marginTop: 4, fontSize: 22, lineHeight: 28, fontWeight: '800', textAlign: 'center' },
  subtitle: { marginTop: 3, fontSize: 11, textAlign: 'center' },
  card: { width: '100%' },
  loading: { minHeight: 250, alignItems: 'center', justifyContent: 'center' },
  errorBox: { borderRadius: 11, paddingHorizontal: 11, paddingVertical: 9, marginBottom: 12 },
  errorText: { fontSize: 11, lineHeight: 16 },
  fields: { gap: 11 },
  submit: { marginTop: 15, minHeight: 42 },
  termsLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 9, borderWidth: 1, borderRadius: 12, paddingHorizontal: 11, marginTop: 11 },
  termsStatus: { fontSize: 15, fontWeight: '900' },
  termsText: { flex: 1, fontSize: 10, fontWeight: '600' },
  chevron: { fontSize: 20 },
  loginRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 16 },
});
