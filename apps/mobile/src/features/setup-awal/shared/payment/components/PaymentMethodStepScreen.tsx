//========================================================================================
//apps\mobile\src\features\setup-awal\company\step5-payment\components\PaymentMethodStepScreen.tsx
//========================================================================================

import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppStickyActionCard } from '@/components/ui/cards/AppStickyActionCard';
import { useTheme } from '@/theme';
import { PaymentMethodOptions, PaymentAccountOptions } from './PaymentMethodOptions';
import { PaymentSummaryCard } from './PaymentSummaryCard';
import { usePaymentMethodStep } from '../hooks/usePaymentMethodStep';
import { TenantSetupStepper } from '@/features/setup-awal/tenant/components/TenantSetupStepper';

export function PaymentMethodStepScreen() {
  const step = usePaymentMethodStep();
  const { palette, tokens } = useTheme();
  const canContinue = Boolean(step.method && (step.method !== 'BANK_TRANSFER' || step.bank));
  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.safe, { backgroundColor: tokens.background }]}>
    {step.isTenant && <TenantSetupStepper currentStep={4} />}
    {!step.isTenant && <Text style={[styles.paymentStep, { color: palette.primary }]}>SETUP AWAL · 6/6</Text>}
    <View style={styles.pageHeading}>
      <Text style={[styles.title, { color: palette.primary }]}>Pilih Metode Pembayaran</Text>
      <Text style={[styles.subtitle, { color: tokens.textSoft }]}>{step.isTenant ? 'Pilih cara pembayaran langganan toko Anda.' : 'Pilih cara pembayaran untuk mengaktifkan dashboard premium.'}</Text>
    </View>
    {step.loading ? <View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.loadingText, { color: tokens.textSoft }]}>Menyiapkan pilihan pembayaran…</Text></View> : <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <PaymentSummaryCard total={step.total} label={step.isTenant ? 'Tagihan langganan toko' : 'Total setup awal'} />
      <AppCard style={styles.card}><PaymentMethodOptions title="Metode pembayaran" options={step.methods} selected={step.method} onSelect={(option) => step.selectMethod(option.type)} /></AppCard>
      {step.method === 'BANK_TRANSFER' && <AppCard style={styles.card}><PaymentAccountOptions accounts={step.accounts} selected={step.bank} onSelect={step.setBank} /></AppCard>}
      {!!step.error && <Text accessibilityRole="alert" style={[styles.error, { color: palette.danger }]}>{step.error}</Text>}
    </ScrollView>}
    <AppStickyActionCard style={styles.actions}>
      <AppButton title="Kembali" variant="outline" size="small" disabled={step.busy} onPress={step.goBack} style={styles.action}>
        <View style={styles.buttonContent}><SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={13} tintColor={palette.primary} /><Text style={[styles.buttonText, { color: palette.primary }]}>Kembali</Text></View>
      </AppButton>
      <AppButton title="Lanjutkan" size="small" disabled={step.loading || step.busy || !canContinue} loading={step.busy} onPress={() => void step.continueStep()} style={styles.action}>
        <View style={styles.buttonContent}><Text style={[styles.buttonText, { color: palette.primaryForeground }]}>Lanjutkan</Text><SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={13} tintColor={palette.primaryForeground} /></View>
      </AppButton>
    </AppStickyActionCard>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1 }, paymentStep: { paddingHorizontal: 17, paddingTop: 10, fontSize: 9, fontWeight: '800', letterSpacing: 1 }, pageHeading: { paddingHorizontal: 17, paddingTop: 10, paddingBottom: 5, gap: 4 }, title: { fontSize: 18, fontWeight: '800' }, subtitle: { fontSize: 11, lineHeight: 16 }, center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10 }, loadingText: { fontSize: 11 }, content: { flexGrow: 1, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14, gap: 12 }, card: { width: '100%', gap: 10 }, error: { fontSize: 11, lineHeight: 16 }, actions: { flexDirection: 'row', gap: 9, marginHorizontal: 6, minHeight: 48, paddingVertical: 4 }, action: { flex: 1, minWidth: 0, minHeight: 38 }, buttonContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }, buttonText: { fontSize: 10, fontWeight: '800' } });

