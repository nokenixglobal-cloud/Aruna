//=========================================
//apps\mobile\src\app\tenant\open\index.tsx
//=========================================

import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest, fetchTenantOnboarding } from '@/lib/api';
import { useTheme } from '@/theme';

export default function TenantOpenScreen() {
  const { token, loading } = useAuth(); const { palette, tokens } = useTheme(); const [message, setMessage] = useState('Memeriksa kelengkapan akun…'); const [error, setError] = useState(''); const [attempt, setAttempt] = useState(0);
  const run = useCallback(async () => {
    if (loading) return;
    if (!token) { router.replace({ pathname: '/login', params: { next: '/tenant/open' } } as any); return; }
    setMessage('Memeriksa biodata Buyer…'); setError('');
    try {
      const [profile, application] = await Promise.all([
        apiRequest<any>('/user/profile', token),
        fetchTenantOnboarding(token).catch(() => ({ application: null })),
      ]);
      if (!profile?.full_name?.trim() || !/^\d{16}$/.test(String(profile?.nik || '').trim()) || !profile?.tanggal_lahir || !(profile?.address || profile?.alamat_rumah)?.trim()) {
        router.replace({ pathname: '/profile/data-diri', params: { next: '/tenant/open' } } as any); return;
      }
      if (application.application?.status === 'PENDING') { router.replace('/setup-awal/tenant-waiting-approval'); return; }
      if (application.application?.status === 'APPROVED' && application.application.tenant_id) { router.replace(`/dashboard/${application.application.tenant_id}` as any); return; }
      router.replace('/tenant/tenant-select' as any);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pemeriksaan akun belum dapat dilakukan.'); setMessage('Belum dapat melanjutkan pembukaan toko.'); }
  }, [loading, token, attempt]);
  useEffect(() => { void run(); }, [run]);
  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><View style={styles.content}><View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}>{error ? <Text style={[styles.iconText, { color: palette.primary }]}>▣</Text> : <ActivityIndicator color={palette.primary} />}</View><Text style={[styles.eyebrow, { color: palette.primary }]}>PERSIAPAN BUKA TOKO</Text><Text style={[styles.title, { color: tokens.foreground }]}>{message}</Text><Text style={[styles.subtitle, { color: tokens.textSoft }]}>Kami memeriksa biodata Buyer sebelum Anda memilih Dashboard Standar atau Premium.</Text>{!!error && <><Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{error}</Text><Text onPress={() => setAttempt((value) => value + 1)} style={[styles.retry, { color: palette.primary }]}>Coba lagi</Text></>}</View></SafeAreaView>;
}
const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }, icon: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 20, marginBottom: 5 }, iconText: { fontSize: 25 }, eyebrow: { fontSize: 9, letterSpacing: 1.4, fontWeight: '800' }, title: { fontSize: 20, textAlign: 'center', fontWeight: '800' }, subtitle: { maxWidth: 310, fontSize: 12, lineHeight: 18, textAlign: 'center' }, error: { fontSize: 11, textAlign: 'center' }, retry: { fontSize: 12, fontWeight: '800', padding: 8 } });
