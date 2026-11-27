//===========================================
//apps\mobile\src\app\(auth)\set-password.tsx
//===========================================

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { PasswordInput } from '@/components/ui/forms/PasswordInput';
import { setUserPassword } from '@/lib/api';
import { useTheme } from '@/theme';

export default function SetPasswordScreen() {
  const { token: rawToken } = useLocalSearchParams<{ token?: string | string[] }>();
  const token = Array.isArray(rawToken) ? rawToken[0] : rawToken;
  const { palette, tokens } = useTheme();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!token) { setError('Tautan pengaturan password tidak memiliki token. Buka kembali tautan dari email Anda.'); return; }
    if (password.length < 10) { setError('Password minimal 10 karakter.'); return; }
    if (password !== confirmation) { setError('Konfirmasi password belum sama.'); return; }
    setSaving(true); setError('');
    try {
      await setUserPassword(token, password);
      router.replace('/login?passwordSet=1');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Password belum dapat disimpan.');
    } finally { setSaving(false); }
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <View style={styles.intro}><Text style={[styles.eyebrow, { color: palette.primary }]}>AMANKAN AKUN</Text><Text style={[styles.title, { color: tokens.foreground }]}>Buat password baru</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>Gunakan password yang kuat dan mudah Anda ingat.</Text></View>
    <AppCard style={styles.card}>
      <PasswordInput label="Password baru" required value={password} onChangeText={setPassword} placeholder="Minimal 10 karakter" autoCapitalize="none" autoCorrect={false} textContentType="newPassword" density="compact" />
      <PasswordInput label="Konfirmasi password" required value={confirmation} onChangeText={setConfirmation} placeholder="Ulangi password baru" autoCapitalize="none" autoCorrect={false} textContentType="newPassword" density="compact" />
      {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text>}
      <AppButton title="Simpan password" onPress={() => void submit()} loading={saving} size="medium" fullWidth style={styles.submit} />
    </AppCard>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flexGrow: 1, justifyContent: 'center', padding: 18, gap: 22 }, intro: { alignItems: 'center', gap: 7 }, eyebrow: { fontSize: 10, letterSpacing: 1.3, fontWeight: '800' }, title: { fontSize: 23, lineHeight: 29, fontWeight: '800', textAlign: 'center' }, subtitle: { fontSize: 12, lineHeight: 18, textAlign: 'center' }, card: { gap: 14 }, error: { fontSize: 11, lineHeight: 17 }, submit: { minHeight: 42, marginTop: 2 } });
