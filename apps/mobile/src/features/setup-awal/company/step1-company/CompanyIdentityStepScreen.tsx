//===============================================================================
//apps\mobile\src\features\setup-awal\company\step1-company\CompanyIdentityStepScreen.tsx
//===============================================================================

import { SetupStepLayout } from '../../shared/components/SetupStepLayout';
import { CompanyIdentityForm } from './components/CompanyIdentityForm';
import { useCompanyIdentityStep } from './hooks/useCompanyIdentityStep';

export function CompanyIdentityStepScreen() {
  const step = useCompanyIdentityStep();
  return <SetupStepLayout step={1} title="Identitas Perusahaan" loading={step.loading} error={step.error} busy={step.busy} continueLabel="Lanjutkan" onContinue={() => void step.continueStep()} onOpenCatalog={step.openCatalog}>
    <CompanyIdentityForm value={step.company} types={step.companyTypes} onChange={step.update} />
  </SetupStepLayout>;
}


