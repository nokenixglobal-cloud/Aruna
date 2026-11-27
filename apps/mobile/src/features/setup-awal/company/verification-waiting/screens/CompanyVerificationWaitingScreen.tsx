import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest } from '@/lib/api';
import { useTheme } from '@/theme';

type ReviewStatus = { review_status?: string; verification_status?: string; rejection_reason?: string | null } | null;

export default function CompanyVerificationWaitingScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [review, setReview] = useState<ReviewStatus>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    try {
      const result = await apiRequest<ReviewStatus>('/system/setup-awal/review-status', token);
      setReview(result); setError('');
      if (result?.review_status === 'verification_approved') router.replace('/setup-awal/step5-payment/method' as any);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Status verifikasi belum dapat dimuat.'); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => {
    void refresh();
    const timer = setInterval(() => void refresh(), 5000);
    return () => clearInterval(timer);
  }, [refresh]);
  const rejected = review?.review_status === 'verification_rejected' || review?.verification_status === 'REJECTED';

  return <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
    <View style={styles.content}>
      <View style={[styles.icon, { backgroundColor: rejected ? `${palette.danger}18` : tokens.primarySoft }]}>
        <SymbolView name={rejected ? { ios: 'exclamationmark.triangle.fill', android: 'warning', web: 'warning' } : { ios: 'clock.fill', android: 'schedule', web: 'schedule' }} size={30} tintColor={rejected ? palette.danger : palette.primary} />
      </View>
      <Text style={[styles.eyebrow, { color: tokens.textSoft }]}>VERIFIKASI COMPANY</Text>
      <Text style={[styles.title, { color: tokens.foreground }]}>{rejected ? 'Pengajuan perlu diperbaiki' : 'Pengajuan sedang ditinjau'}</Text>
      <Text style={[styles.description, { color: tokens.textSoft }]}>{rejected ? 'Periksa alasan penolakan dan kirim ulang dokumen yang sudah diperbaiki. Pembayaran tersedia setelah disetujui.' : 'Tim Aruna sedang meninjau dokumen pemilik dan data perusahaan. Tahap pembayaran dibuka setelah pengajuan disetujui.'}</Text>
      {rejected && !!review?.rejection_reason && <Text style={[styles.reason, { color: palette.danger, borderColor: `${palette.danger}40`, backgroundColor: `${palette.danger}10` }]}>{review.rejection_reason}</Text>}
      {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
      {!rejected && <View style={styles.polling}>{loading ? <ActivityIndicator size="small" color={palette.primary} /> : <SymbolView name={{ ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={14} tintColor={tokens.textSoft} />}<Text style={[styles.pollText, { color: tokens.textSoft }]}>Status diperbarui otomatis</Text></View>}
      <Pressable onPress={() => rejected ? router.push('/setup-awal/dokumen-penanggung-jawab?mode=company&next=%2Fsetup-awal%2Fverification-menunggu' as any) : void refresh()} style={[styles.button, { backgroundColor: palette.primary }]}>
        <Text style={[styles.buttonText, { color: palette.primaryForeground }]}>{rejected ? 'Perbaiki dokumen' : 'Periksa status'}</Text>
        <SymbolView name={rejected ? { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' } : { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' }} size={15} tintColor={palette.primaryForeground} />
      </Pressable>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  icon: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  eyebrow: { fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 }, title: { fontSize: 21, lineHeight: 28, fontWeight: '800', textAlign: 'center' },
  description: { marginTop: 10, maxWidth: 360, fontSize: 12, lineHeight: 19, textAlign: 'center' }, reason: { marginTop: 18, width: '100%', padding: 13, borderWidth: 1, borderRadius: 13, fontSize: 12, lineHeight: 18 },
  error: { marginTop: 14, fontSize: 11, textAlign: 'center' }, polling: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 20 }, pollText: { fontSize: 10 },
  button: { marginTop: 24, minHeight: 45, paddingHorizontal: 18, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, buttonText: { fontSize: 12, fontWeight: '800' },
});
