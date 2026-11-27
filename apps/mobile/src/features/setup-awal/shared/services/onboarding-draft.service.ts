//===============================================================================
//apps\mobile\src\features\setup-awal\shared\services\onboarding-draft.service.ts
//===============================================================================

import { loadOnboardingDraft, saveOnboardingDraft } from '@/lib/auth-flow-storage';
import type { OnboardingDraft } from '../types/setup.types';

export const getOnboardingDraft = () => loadOnboardingDraft() as Promise<OnboardingDraft>;
export const persistOnboardingDraft = (draft: OnboardingDraft) => saveOnboardingDraft(draft);
