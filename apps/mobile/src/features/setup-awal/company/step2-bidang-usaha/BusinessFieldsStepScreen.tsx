//===================================================================================
//apps\mobile\src\features\setup-awal\company\step2-bidang-usaha\BusinessFieldsStepScreen.tsx
//===================================================================================

import { SetupStepLayout } from '../../shared/components/SetupStepLayout';
import { BusinessFieldSelector } from './components/BusinessFieldSelector';
import { useBusinessFieldsStep } from './hooks/useBusinessFieldsStep';

export function BusinessFieldsStepScreen() {
  const step = useBusinessFieldsStep();
  return <SetupStepLayout step={2} title="Bidang Usaha" loading={step.loading} error={step.error} busy={step.busy} continueLabel="Lanjutkan" onContinue={() => void step.continueStep()} onBack={step.goBack}>
    <BusinessFieldSelector fields={step.fields} selected={step.selected} onToggle={step.toggleField} />
  </SetupStepLayout>;
}


