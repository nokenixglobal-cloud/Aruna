//====================================
//apps\mobile\src\app\(auth)\login.tsx
//====================================

import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppTextInput } from '@/components/ui/forms/AppTextInput';
import { PasswordInput } from '@/components/ui/forms/PasswordInput';
import { ThemeMenu } from '@/components/theme/ThemeMenu';
import { useAuth } from '@/contexts/auth-context';
import { fetchSystemLogo, getMobileLoginRedirect, hasUserRoleInScope, requestPasswordReset } from '@/lib/api';
import { useTheme } from '@/theme';

export default function LoginScreen() {
  const params = useLocalSearchParams<{ redirect?: string | string[] }>();
  const requestedRedirect = Array.isArray(params.redirect) ? params.redirect[0] : params.redirect;
  const productRedirect = requestedRedirect?.startsWith('/products/') && !requestedRedirect.startsWith('//')
    ? requestedRedirect
    : null;
  const { token, user, loading, signIn } = useAuth();
  const { mode, palette, tokens } = useTheme();
  const colors = {
    page: tokens.background,
    surfaceSoft: tokens.surfaceSoft,
    text: tokens.foreground,
    muted: tokens.textSoft,
    border: tokens.borderSoft,
    accent: palette.primary,
    accentSoft: tokens.primarySoft,
    danger: palette.danger,
    dangerSoft: tokens.dangerSoft,
    success: palette.success,
  };
  const ornamentColor = mode === 'dark' ? palette.accent : palette.primary;
  const ornamentOpacity = mode === 'dark' ? 0.1 : 0.055;
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [systemLogo, setSystemLogo] = useState<string | null>(null);
  const [systemLogoFailed, setSystemLogoFailed] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSystemLogo().then((url) => {
      if (active) setSystemLogo(url);
    }).catch(() => {
      if (active) setSystemLogo(null);
    });
    return () => { active = false; };
  }, []);

  if (loading) return <SafeAreaView style={[styles.loading, { backgroundColor: colors.page }]}><ActivityIndicator color={colors.accent} size="large" /></SafeAreaView>;
  if (token) {
    if (productRedirect && hasUserRoleInScope(user, 'buyer', 'public')) {
      return <Redirect href={productRedirect as any} />;
    }
    return <Redirect href={getMobileLoginRedirect(user) as any} />;
  }

  const onSubmit = async () => {
    if (!identifier.trim() || !password) {
      setError('Masukkan email, nomor HP, atau nama akun beserta password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try { await signIn(identifier, password); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Login gagal. Silakan coba lagi.'); }
    finally { setSubmitting(false); }
  };

  const onRequestReset = async () => {
    if (!forgotEmail.trim()) {
      setForgotError('Masukkan email akun terlebih dahulu.');
      return;
    }
    setForgotLoading(true);
    setForgotError('');
    setForgotMessage('');
    try {
      const result = await requestPasswordReset(forgotEmail);
      setForgotMessage(result.message);
    } catch (cause) {
      setForgotError(cause instanceof Error ? cause.message : 'Permintaan tautan gagal.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.page }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.main}>
          <View pointerEvents="none" style={styles.ornamentTop}>
            <Svg width="100%" height="100%" viewBox="0 0 430 210" preserveAspectRatio="xMaxYMin slice">
              <Path
                d="M446 -18C366 22 340 72 357 117c13 35 43 57 75 81M423 -18C343 22 317 72 334 117c13 35 43 57 75 81M335 41l15 15-15 15-15-15 15-15Zm-36 37 11 11-11 11-11-11 11-11Zm60 1 11 11-11 11-11-11 11-11ZM0 201c61-25 112-25 164 0"
                fill="none"
                stroke={ornamentColor}
                strokeWidth={1.2}
                opacity={ornamentOpacity}
              />
            </Svg>
          </View>
          <View style={styles.themeMenu}><ThemeMenu /></View>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.intro}>
              <View style={styles.brandLogoWrap}>
                {systemLogo && !systemLogoFailed
                  ? <Image source={{ uri: systemLogo }} resizeMode="contain" accessibilityLabel="Logo ARUNA" onError={() => setSystemLogoFailed(true)} style={styles.brandLogo} />
                  : <View style={[styles.brandMark, { backgroundColor: colors.accentSoft }]}><Text style={[styles.brandMarkText, { color: colors.accent }]}>A</Text></View>}
              </View>
              <Text style={[styles.introTitle, { color: colors.text }]}>Selamat Datang</Text>
              <Text style={[styles.introDescription, { color: colors.muted }]}>Masuk untuk melanjutkan.</Text>
            </View>

            <View style={styles.formContent}>
              {error ? <View accessibilityRole="alert" style={[styles.messageBox, { backgroundColor: colors.dangerSoft, borderColor: colors.border }]}><Text style={[styles.messageText, { color: colors.danger }]}>{error}</Text></View> : null}

              <View style={styles.fields}>
                <AppTextInput
                  label="Email / No. HP / Nama Akun"
                  labelStyle={styles.fieldLabel}
                  density="compact"
                  value={identifier}
                  onChangeText={setIdentifier}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="default"
                  textContentType="username"
                  placeholder="Masukkan identitas akun"
                  returnKeyType="next"
                  leading={<Text style={{ color: colors.muted, fontSize: 15, fontWeight: '700' }}>@</Text>}
                />

                <PasswordInput
                  label="Password"
                  labelStyle={styles.fieldLabel}
                  density="compact"
                  value={password}
                  onChangeText={setPassword}
                  textContentType="password"
                  placeholder="Masukkan password"
                  onSubmitEditing={onSubmit}
                  returnKeyType="go"
                  leading={<Text style={{ color: colors.muted, fontSize: 14 }}>▣</Text>}
                />
              </View>

              <Pressable onPress={() => {
                setShowForgotPassword((value) => !value);
                setForgotEmail(identifier.includes('@') ? identifier : '');
                setForgotMessage('');
                setForgotError('');
              }} style={styles.forgotLink}>
                <Text style={[styles.forgotText, { color: colors.accent }]}>{showForgotPassword ? 'Tutup lupa password' : 'Lupa password?'}</Text>
              </Pressable>

              {showForgotPassword && <View style={[styles.forgotPanel, { backgroundColor: colors.surfaceSoft, borderColor: colors.border }]}>
                <Text style={[styles.forgotDescription, { color: colors.muted }]}>Masukkan email akun untuk menerima tautan pengaturan password.</Text>
                <AppTextInput value={forgotEmail} onChangeText={setForgotEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="Email akun" accessibilityLabel="Email untuk reset password" variant="default" />
                {!!forgotMessage && <Text accessibilityRole="alert" style={[styles.resetMessage, { color: colors.success }]}>{forgotMessage}</Text>}
                {!!forgotError && <Text accessibilityRole="alert" style={[styles.resetMessage, { color: colors.danger }]}>{forgotError}</Text>}
                <AppButton title="Kirim tautan" loading={forgotLoading} onPress={onRequestReset} fullWidth size="small" />
              </View>}

              <AppButton title="MASUK" loading={submitting} onPress={onSubmit} fullWidth size="medium" style={[styles.submitButton, { shadowColor: colors.accent }]} textStyle={styles.submitButtonText} />
            </View>

            <View style={styles.registerRow}>
              <Text style={[styles.registerText, { color: colors.muted }]}>Belum punya akun?</Text>
              <Pressable onPress={() => router.push(productRedirect
                ? ({ pathname: '/register', params: { redirect: productRedirect } } as any)
                : '/register')}><Text style={[styles.registerLink, { color: colors.accent }]}>Daftar sekarang</Text></Pressable>
            </View>
            <Text style={[styles.secureFooter, { color: colors.muted }]}>Akses aman untuk bisnis Anda</Text>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, overflow: 'hidden' },
  ornamentTop: { position: 'absolute', top: 0, right: 0, width: '100%', height: 210 },
  themeMenu: { position: 'absolute', top: 10, right: 14, zIndex: 2 },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, paddingTop: 52, paddingBottom: 18 },
  intro: { width: '100%', maxWidth: 430, alignItems: 'center', marginBottom: 24 },
  brandLogoWrap: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  brandLogo: { width: 48, height: 48 },
  brandMark: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { fontSize: 23, fontWeight: '900' },
  introTitle: { textAlign: 'center', fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.25 },
  introDescription: { textAlign: 'center', marginTop: 5, fontSize: 12, lineHeight: 18 },
  formContent: { width: '100%', maxWidth: 430 },
  fieldLabel: { fontSize: 10, lineHeight: 14 },
  messageBox: { borderWidth: 1, borderRadius: 11, padding: 9, marginBottom: 10 },
  messageText: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  fields: { gap: 10 },
  forgotLink: { alignSelf: 'flex-end', marginTop: 1, marginBottom: 7, paddingVertical: 4 },
  forgotText: { fontSize: 11, fontWeight: '700' },
  forgotPanel: { borderWidth: 1, borderRadius: 12, padding: 11, marginBottom: 13, gap: 8 },
  forgotDescription: { fontSize: 10, lineHeight: 15 },
  resetMessage: { fontSize: 10, lineHeight: 15 },
  submitButton: { borderRadius: 11, marginTop: 5, shadowOffset: { width: 0, height: 7 }, shadowOpacity: 0.2, shadowRadius: 13, elevation: 3 },
  submitButtonText: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  registerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 4, marginTop: 22 },
  registerText: { fontSize: 11 },
  registerLink: { fontSize: 11, fontWeight: '800' },
  secureFooter: { fontSize: 9, textAlign: 'center', marginTop: 9 },
});
