//==================================================================================
//apps\mobile\src\features\setup-awal\company\step1-company\services\company-type.service.ts
//==================================================================================

import { apiRequest } from '@/lib/api';
import { unwrapSetupList, type SetupOption } from '../../../shared/types/setup.types';

export async function fetchCompanyTypes(): Promise<SetupOption[]> {
  return unwrapSetupList(await apiRequest<any>('/master/public/company-types'));
}


