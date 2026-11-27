//=========================================================================================
//apps\mobile\src\features\setup-awal\company\step2-bidang-usaha\services\business-field.service.ts
//=========================================================================================

import { apiRequest } from '@/lib/api';
import { unwrapSetupList, type SetupOption } from '../../../shared/types/setup.types';

export async function fetchBusinessFields(): Promise<SetupOption[]> {
  return unwrapSetupList(await apiRequest<any>('/master/public/business-fields'));
}


