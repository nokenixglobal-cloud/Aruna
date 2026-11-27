//=======================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\PricingStepScreen.tsx
//=======================================================================

import { SetupStepLayout } from '../../shared/components/SetupStepLayout';
import { SetupChoiceRow } from '../../shared/components/SetupChoiceRow';
import { AppCard } from '@/components/ui/cards/AppCard';
import { Text, View } from 'react-native';
import { useTheme } from '@/theme';
import { formatSetupMoney } from '../../shared/utils/format-money';
import { PricingSummary } from './components/pricing-summary';
import { usePricingStep } from './hooks/usePricingStep';

export function PricingStepScreen() {
  const step = usePricingStep();
  const { tokens } = useTheme();
  return <SetupStepLayout step={5} title="Pilih Periode Langganan" loading={step.loading} error={step.error} busy={step.busy} continueLabel="Lanjut ke pembayaran" onContinue={() => void step.continueStep()} onBack={step.goBack}>
    <AppCard padding={0} radius={14} style={{ overflow: 'hidden' }}>
    <View style={{ gap: 8, padding: 15 }}>
      <Text style={{ color: tokens.foreground, fontSize: 12, fontWeight: '800' }}>Pilih periode langganan</Text>
      <SetupChoiceRow title="Bulanan" subtitle={step.monthlyEstimate.available ? `${formatSetupMoney(step.monthlyEstimate.total)} / bulan` : 'Tarif bulanan belum lengkap'} selected={step.period === 'monthly'} onPress={() => { if (step.monthlyEstimate.available) step.setPeriod('monthly'); }} />
      <SetupChoiceRow title="Tahunan" subtitle={step.yearlyEstimate.available ? `${formatSetupMoney(step.yearlyEstimate.total)} / tahun` : 'Tarif tahunan belum lengkap'} selected={step.period === 'yearly'} onPress={() => { if (step.yearlyEstimate.available) step.setPeriod('yearly'); }} />
    </View>
    <PricingSummary rows={step.pricingLines} unitMap={step.unitMap} addons={step.addons} addonRecords={step.addonRecords} period={step.period} total={step.setupTotal} companyTypeName={step.companyTypeName} companyTypeSubtotal={step.companyTypeSubtotal} />
    </AppCard>
  </SetupStepLayout>;
}


