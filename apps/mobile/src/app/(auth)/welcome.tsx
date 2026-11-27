//======================================
//apps\mobile\src\app\(auth)\welcome.tsx
//======================================

import { router } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useAuth } from '@/contexts/auth-context';
import { hasUserScope } from '@/lib/api';
import { useTheme } from '@/theme';

export default function WelcomeScreen() {
  const { user, loading, refreshUser } = useAuth();
  const { palette, tokens } = useTheme();
  useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user]);

  if (loading || !user) return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><View style={styles.center}><ActivityIndicator color={palette.primary} /></View></SafeAreaView>;
  const isTenant = hasUserScope(user, 'tenant') || Boolean(user.tenant_id || user.tenantId || user.contextUuid);
  const openWorkspace = async () => {
    await refreshUser();
    const context = user.tenant_id || user.tenantId || user.contextUuid;
    router.replace(isTenant && context ? `/dashboard/${context}` : '/dashboard');
  };

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><View style={styles.content}>
    <View style={[styles.successMark, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.check, { color: palette.primary }]}>✓</Text></View>
    <Text style={[styles.eyebrow, { color: palette.primary }]}>AKUN SIAP DIGUNAKAN</Text>
    <Text style={[styles.title, { color: tokens.foreground }]}>Selamat datang{user.nama ? `, ${user.nama.split(' ')[0]}` : ''}!</Text>
    <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Akun Anda telah aktif. Lanjutkan ke ruang kerja untuk mengelola usaha dan layanan Aruna.</Text>
    <AppCard style={styles.card}><Text style={[styles.cardTitle, { color: tokens.foreground }]}>Langkah berikutnya</Text><Text style={[styles.cardText, { color: tokens.textSoft }]}>Lengkapi profil dan data usaha agar fitur yang tersedia sesuai dengan kebutuhan Anda.</Text><AppButton title="Buka ruang kerja" onPress={() => void openWorkspace()} fullWidth size="medium" style={styles.button} /></AppCard>
    <AppButton title="Jelajahi katalog produk" variant="outline" onPress={() => router.replace('/products')} fullWidth size="small" />
  </View></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, center: { flex: 1, justifyContent: 'center', alignItems: 'center' }, content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, gap: 13 }, successMark: { width: 62, height: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 22, marginBottom: 7 }, check: { fontSize: 31, fontWeight: '800' }, eyebrow: { fontSize: 9, letterSpacing: 1.2, fontWeight: '800' }, title: { fontSize: 23, lineHeight: 30, textAlign: 'center', fontWeight: '800' }, subtitle: { maxWidth: 310, fontSize: 12, lineHeight: 19, textAlign: 'center' }, card: { width: '100%', gap: 9, marginTop: 8 }, cardTitle: { fontSize: 14, fontWeight: '800' }, cardText: { fontSize: 11, lineHeight: 17 }, button: { minHeight: 42, marginTop: 5 } });
