//================================================================================
//apps\mobile\src\features\setup-awal\company\step3-unit-usaha\BusinessUnitsStepScreen.tsx
//================================================================================

import { SetupStepLayout } from '../../shared/components/SetupStepLayout';
import { BusinessUnitsEditor } from './components/BusinessUnitsEditor';
import { useBusinessUnitsStep } from './hooks/useBusinessUnitsStep';

export function BusinessUnitsStepScreen() {
  const step = useBusinessUnitsStep();
  return <SetupStepLayout step={3} title="Unit Usaha" loading={step.loading} error={step.error} busy={step.busy} continueDisabled={!step.canContinue} continueLabel="Lanjutkan" onContinue={() => void step.continueStep()} onBack={step.goBack}>
    <BusinessUnitsEditor sections={step.sections} onChange={step.updateUnit} onAdd={step.addUnit} />
  </SetupStepLayout>;
}


