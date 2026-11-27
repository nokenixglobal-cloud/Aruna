import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { CircleAlert, LoaderCircle } from 'lucide-react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { fetchTenantOnboarding } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { TenantSetupStepper } from '@/features/setup-awal/tenant/components/TenantSetupStepper';

type TenantApplication = {
  status?: string;
  tenant_id?: string | null;
  store_name?: string | null;
  rejection_reason?: string | null;
};

export default function TenantWaitingApprovalScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [application, setApplication] = useState<TenantApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const checkingRef = useRef(false);
  const mountedRef = useRef(true);
  const spinValue = useRef(new Animated.Value(0)).current;

  const check = useCallback(async () => {
    if (!token || checkingRef.current) return;
    checkingRef.current = true;
    if (mountedRef.current) {
      setError('');
    }

    try {
      const result = await fetchTenantOnboarding(token);
      if (!mountedRef.current) return;
      const current = (result.application ?? null) as TenantApplication | null;
      setApplication(current);

      if (current?.status === 'WAITING_PAYMENT') {
        router.replace('/setup-awal/step5-payment/method' as any);
      } else if (current?.status === 'APPROVED' && current.tenant_id) {
        router.replace(`/dashboard/${current.tenant_id}` as any);
      } else if (!current) {
        router.replace('/setup-awal/tenant-create' as any);
      }
    } catch (cause) {
      if (mountedRef.current) {
        setError(cause instanceof Error ? cause.message : 'Status pengajuan belum dapat diperiksa.');
      }
    } finally {
      checkingRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    if (application?.status === 'REJECTED') {
      spinValue.stopAnimation();
      spinValue.setValue(0);
      return;
    }
    const animation = Animated.loop(Animated.timing(spinValue, {
      toValue: 1,
      duration: 3600,
      easing: Easing.linear,
      useNativeDriver: true,
    }));
    animation.start();
    return () => animation.stop();
  }, [application?.status, spinValue]);

  useEffect(() => {
    mountedRef.current = true;
    if (!token) {
      router.replace('/login' as any);
      setLoading(false);
      return () => { mountedRef.current = false; };
    }

    void check();
    const timer = setInterval(() => void check(), 10000);
    return () => {
      mountedRef.current = false;
      clearInterval(timer);
    };
  }, [check, token]);

  const rejected = application?.status === 'REJECTED';
  const documentReview = application?.status === 'WAITING_VERIFICATION';
  const activationReview = application?.status === 'PENDING';
  const title = rejected ? 'Pengajuan perlu diperbaiki' : activationReview ? 'Pembayaran diterima' : 'Dokumen pemilik sedang diverifikasi';
  const statusLabel = rejected ? 'Perlu perbaikan' : activationReview ? 'Menunggu approval aktivasi' : 'Menunggu verifikasi dokumen';

  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: tokens.background }]}>
      <TenantSetupStepper currentStep={rejected ? 3 : application?.status === 'WAITING_VERIFICATION' ? 3 : application?.status === 'WAITING_PAYMENT' ? 4 : 5} />
      <View style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: rejected ? tokens.dangerSoft : tokens.primarySoft }]}>
          {rejected
            ? <CircleAlert size={28} color={palette.danger} />
            : <Animated.View style={{ transform: [{ rotate: spinValue.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
              <LoaderCircle size={28} color={palette.primary} />
            </Animated.View>}
        </View>
      </View>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: palette.primary }]}>{loading ? 'Memeriksa pengajuan toko' : title}</Text>
        <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{loading
          ? 'Mengambil status terbaru.'
          : rejected
            ? 'Periksa catatan peninjau, lalu perbaiki data pengajuan toko Anda.'
            : activationReview ? 'Pembayaran berhasil. Super Admin sedang meninjau pengajuan akhir sebelum tenant dibuat.' : 'KTP, selfie, dan data toko Anda sedang diperiksa. Pembayaran akan dibuka setelah dokumen disetujui.'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!loading && (
          <AppCard style={styles.applicationCard}>
            <View style={styles.applicationHeading}>
              <View style={[styles.storeIcon, { backgroundColor: tokens.primarySoft }]}>
                <SymbolView name={{ ios: 'storefront', android: 'storefront', web: 'storefront' }} size={19} tintColor={palette.primary} />
              </View>
              <View style={styles.storeCopy}>
                <Text style={[styles.label, { color: tokens.textSoft }]}>NAMA TOKO</Text>
                <Text numberOfLines={2} style={[styles.storeName, { color: tokens.foreground }]}>{application?.store_name || 'Pengajuan toko'}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: rejected ? tokens.dangerSoft : `${palette.warning}18` }]}>
                <Text style={[styles.statusText, { color: rejected ? palette.danger : palette.warning }]}>{statusLabel}</Text>
              </View>
            </View>

            {rejected ? (
              <View style={[styles.messageBox, { backgroundColor: tokens.dangerSoft, borderColor: tokens.borderSoft }]}>
                <Text style={[styles.messageTitle, { color: palette.danger }]}>Catatan peninjau</Text>
                <Text style={[styles.messageText, { color: tokens.foreground }]}>{application?.rejection_reason || 'Silakan periksa kembali data dan dokumen pengajuan Anda.'}</Text>
              </View>
            ) : (
              <View style={[styles.messageBox, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.borderSoft }]}>
                <SymbolView name={{ ios: 'shield.lefthalf.filled', android: 'verified_user', web: 'verified_user' }} size={18} tintColor={palette.primary} />
                <View style={styles.flexText}>
                  <Text style={[styles.messageText, { color: tokens.textSoft }]}>{documentReview ? 'Setelah verifikasi dokumen disetujui, Anda dapat melanjutkan pembayaran paket.' : 'Dashboard toko akan aktif setelah approval aktivasi disetujui.'}</Text>
                  <Text style={[styles.staticStatus, { color: tokens.textSoft }]}>Status diperiksa otomatis.</Text>
                </View>
              </View>
            )}
          </AppCard>
        )}

        {!!error && (
          <View style={[styles.errorBox, { backgroundColor: tokens.dangerSoft, borderColor: tokens.borderSoft }]}>
            <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text>
          </View>
        )}

      </ScrollView>

      <AppStickyActionCard style={styles.actions}>
        {rejected ? (
          <AppButton title="Perbaiki pengajuan" size="small" onPress={() => router.replace('/setup-awal/tenant-create' as any)} style={styles.action} />
        ) : null}
        <AppButton title="Kembali ke Marketplace" size="small" variant={rejected ? 'outline' : 'primary'} onPress={() => router.replace('/products' as any)} style={styles.action} />
      </AppStickyActionCard>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  hero: { alignItems: 'center', paddingTop: 10 },
  heroIcon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  heading: { alignItems: 'center', paddingHorizontal: 17, paddingTop: 10, paddingBottom: 5, gap: 4 },
  title: { width: '100%', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 11, lineHeight: 16, textAlign: 'center' },
  content: { flexGrow: 1, paddingHorizontal: 14, paddingTop: 9, paddingBottom: 14, gap: 12 },
  applicationCard: { gap: 13 },
  applicationHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  storeIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  storeCopy: { flex: 1, minWidth: 0, gap: 3 },
  label: { fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  storeName: { fontSize: 13, fontWeight: '800' },
  statusBadge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 6 },
  statusText: { fontSize: 9, fontWeight: '800' },
  messageBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 12 },
  messageTitle: { fontSize: 10, fontWeight: '800' },
  messageText: { fontSize: 10, lineHeight: 16 },
  flexText: { flex: 1 },
  staticStatus: { marginTop: 4, fontSize: 9, lineHeight: 14 },
  errorBox: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 12, padding: 11 },
  errorText: { fontSize: 10, lineHeight: 15 },
  actions: { flexDirection: 'row', gap: 9, marginHorizontal: 6, minHeight: 48, paddingVertical: 4 },
  action: { flex: 1, minWidth: 0, minHeight: 38 },
});
