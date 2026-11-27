//=============================================================================
//apps\mobile\src\features\setup-awal\company\step4-pricing\types\addon-module.types.ts
//=============================================================================

import type { SetupOption } from '../../../shared/types/setup.types';
export type AddonModuleRecord = SetupOption & { addon_module_id: string | number; billing_cycle?: string; module_kode?: string; module_key?: string; module_nama?: string; price?: number | string; final_price?: number | string; is_active?: boolean; module_is_active?: boolean };


