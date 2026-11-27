//==========================================================
//apps\mobile\src\app\(auth)\setup-awal\waiting-approval.tsx
//==========================================================

import { useEffect } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useAuth } from '@/contexts/auth-context';
import { fetchCurrentUser } from '@/lib/api';
import { useTheme } from '@/theme';

export default function SetupWaitingApprovalScreen() {
  const { token, user, refreshUser, signOut } = useAuth();
  const { palette, tokens } = useTheme();
  useEffect(() => {
    if (!token) return;
    let active = true;
    const check = async () => {
      const fresh = await fetchCurrentUser(token).catch(() => null);
      if (!active || !fresh) return;
      if (fresh.is_approved === true) { await refreshUser(); router.replace('/welcome'); }
    };
    void check();
    const timer = setInterval(() => void check(), 4000);
    return () => { active = false; clearInterval(timer); };
  }, [token]);

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}><View style={styles.content}>
    <View style={[styles.icon, { backgroundColor: tokens.primarySoft }]}><Text style={[styles.iconText, { color: palette.primary }]}>⌛</Text></View>
    <Text style={[styles.title, { color: tokens.foreground }]}>Data sedang ditinjau</Text>
    <Text style={[styles.description, { color: tokens.textSoft }]}>Pengajuan {user?.nama ? `milik ${user.nama} ` : ''}sudah kami terima. Kami akan memperbarui status halaman ini setelah pemeriksaan selesai.</Text>
    <View style={styles.status}><ActivityIndicator color={palette.primary} /><Text style={[styles.statusText, { color: tokens.textSoft }]}>Memeriksa status…</Text></View>
    <AppButton title="Keluar dari akun" variant="outline" size="small" onPress={async () => { await signOut(); router.replace('/login'); }} />
  </View></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22, gap: 14 }, icon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' }, iconText: { fontSize: 25 }, title: { fontSize: 21, fontWeight: '800', textAlign: 'center' }, description: { fontSize: 12, lineHeight: 19, textAlign: 'center', maxWidth: 320 }, status: { flexDirection: 'row', alignItems: 'center', gap: 9, marginVertical: 6 }, statusText: { fontSize: 11, fontWeight: '600' } });
