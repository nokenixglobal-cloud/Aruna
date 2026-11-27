//==================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\components\QrisPaymentScreen.tsx
//==================================================================================

import { ActivityIndicator, Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../utils/format-money';
import { useQrisPayment } from '../hooks/useQrisPayment';

export function QrisPaymentScreen() {
  const payment = useQrisPayment();
  const { palette, tokens } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.eyebrow, { color: palette.primary }]}>PEMBAYARAN · QRIS</Text>
        <Text style={[styles.title, { color: tokens.foreground }]}>Pindai untuk membayar</Text>
        <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Selesaikan pembayaran setup awal melalui aplikasi yang mendukung QRIS.</Text>
        <AppCard style={styles.card}>
          <Text style={[styles.amount, { color: tokens.foreground }]}>{formatSetupMoney(payment.total)}</Text>
          {payment.loading ? <View style={styles.qrBox}><ActivityIndicator color={palette.primary} /></View> : payment.image ? <Image source={{ uri: payment.image }} resizeMode="contain" style={styles.qr} /> : (
            <View style={styles.qrBox}>
              <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{payment.error || 'QRIS belum tersedia.'}</Text>
              <AppButton title="Coba lagi" size="small" variant="outline" onPress={() => void payment.load()} />
            </View>
          )}
          <View style={styles.status}>
            <ActivityIndicator size="small" color={palette.primary} />
            <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{payment.checking ? 'Memeriksa pembayaran…' : 'Status pembayaran diperiksa otomatis'}</Text>
          </View>
          {!!payment.error && !!payment.image && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{payment.error}</Text>}
          <AppButton title="Saya sudah membayar" loading={payment.confirming} onPress={() => void payment.confirm()} size="medium" fullWidth />
        </AppCard>
        <Pressable onPress={payment.goBack} accessibilityRole="button">
          <Text style={[styles.back, { color: palette.primary }]}>Kembali ke metode pembayaran</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 18, gap: 10 },
  eyebrow: { fontSize: 9, letterSpacing: 1, fontWeight: '800' },
  title: { fontSize: 21, fontWeight: '800', textAlign: 'center' },
  subtitle: { fontSize: 11, lineHeight: 17, textAlign: 'center' },
  card: { width: '100%', alignItems: 'center', gap: 13 },
  amount: { fontSize: 20, fontWeight: '800' },
  qr: { width: 220, height: 220, borderRadius: 12, backgroundColor: '#fff' },
  qrBox: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center', gap: 10 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  error: { fontSize: 11, textAlign: 'center' },
  back: { fontSize: 11, fontWeight: '700', padding: 10 },
});


