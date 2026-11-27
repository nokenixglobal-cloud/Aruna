//============================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\components\VirtualAccountPaymentScreen.tsx
//============================================================================================

import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../utils/format-money';
import { useVirtualAccountPayment } from '../hooks/useVirtualAccountPayment';

export function VirtualAccountPaymentScreen() {
  const payment = useVirtualAccountPayment();
  const { palette, tokens } = useTheme();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: tokens.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.eyebrow, { color: palette.primary }]}>PEMBAYARAN · VIRTUAL ACCOUNT</Text>
        <Text style={[styles.title, { color: tokens.foreground }]}>Selesaikan pembayaran</Text>
        <Text style={[styles.subtitle, { color: tokens.textSoft }]}>Transfer ke virtual account berikut. Status pembayaran akan diperiksa otomatis.</Text>
        <AppCard style={styles.card}>
          <Text style={[styles.label, { color: tokens.textSoft }]}>Bank tujuan</Text>
          <Text style={[styles.bank, { color: tokens.foreground }]}>{payment.bankName || 'Virtual Account'}</Text>
          <Text style={[styles.label, { color: tokens.textSoft }]}>Nomor virtual account</Text>
          {payment.loading ? <ActivityIndicator color={palette.primary} /> : <Text selectable style={[styles.number, { color: palette.primary }]}>{payment.number || 'Belum tersedia'}</Text>}
          <Text style={[styles.label, { color: tokens.textSoft }]}>Jumlah pembayaran</Text>
          <Text style={[styles.amount, { color: tokens.foreground }]}>{formatSetupMoney(payment.amount)}</Text>
          {!!payment.error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{payment.error}</Text>}
          <View style={styles.status}>
            <ActivityIndicator size="small" color={palette.primary} />
            <Text style={[styles.statusText, { color: tokens.textSoft }]}>{payment.checking ? 'Memeriksa pembayaran…' : 'Menunggu pembayaran terkonfirmasi'}</Text>
          </View>
          <AppButton title="Perbarui nomor VA" variant="outline" size="small" onPress={() => void payment.load()} fullWidth />
        </AppCard>
        <AppButton title="Kembali" variant="ghost" size="small" onPress={payment.goBack} />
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
  card: { width: '100%', gap: 9 },
  label: { fontSize: 10, fontWeight: '600', marginTop: 3 },
  bank: { fontSize: 14, fontWeight: '800' },
  number: { fontSize: 20, fontWeight: '800', letterSpacing: 1 },
  amount: { fontSize: 20, fontWeight: '800' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginVertical: 6 },
  statusText: { fontSize: 11, lineHeight: 17, textAlign: 'center' },
  error: { fontSize: 11 },
});


