import { Text, View } from 'react-native';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useTheme } from '@/theme';
import { SetupStepLayout } from '../../shared/components/SetupStepLayout';
import { AddonModuleCard } from './components/addon-module-card';
import { useAddonSelectionStep } from './hooks/useAddonSelectionStep';

export function AddonSelectionStepScreen() {
  const step = useAddonSelectionStep();
  const { tokens } = useTheme();

  return <SetupStepLayout step={4} title="Add-on Menu" loading={step.loading} error={step.error} busy={step.busy} continueLabel="Lanjut ke ringkasan biaya" onContinue={() => void step.continueStep()} onBack={step.goBack}>
    <AppCard style={{ width: '100%', gap: 5 }}>
      <Text style={{ color: tokens.foreground, fontSize: 13, fontWeight: '800' }}>
        {step.hasApprovalAddon ? 'Fitur Approval' : 'Fitur tambahan perusahaan'}
      </Text>
      <Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 16 }}>
        {step.hasApprovalAddon
          ? 'Add-on Approval menyediakan alur persetujuan bertingkat pada modul yang mendukungnya. Jabatan approver dan urutan persetujuan dapat diatur setelah setup perusahaan.'
          : 'Pilih add-on sesuai kebutuhan operasional. Pilihan ini opsional dan dapat dilewati.'}
      </Text>
    </AppCard>
    <AddonModuleCard options={step.options} onToggle={step.toggleAddon} />
    <View style={{ alignItems: 'center', paddingHorizontal: 8 }}>
      <Text style={{ color: tokens.textSoft, fontSize: 10, lineHeight: 15, textAlign: 'center' }}>
        Periode tagihan dipilih pada langkah ringkasan biaya berikutnya.
      </Text>
    </View>
  </SetupStepLayout>;
}
