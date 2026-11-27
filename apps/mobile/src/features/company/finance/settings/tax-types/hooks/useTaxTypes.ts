//================================================================================
//apps\mobile\src\features\company\finance\settings\tax-types\hooks\useTaxTypes.ts
//================================================================================
import { useFinanceSettingResource } from '../../shared/hooks/useFinanceSettingResource';
import { listTaxTypes, saveTaxType, toggleTaxType } from '../services/tax-type.service';
const adapter = { list: listTaxTypes, save: saveTaxType, toggle: toggleTaxType };
export function useTaxTypes(token?: string | null, companyId?: string | null) { return useFinanceSettingResource(token, companyId, adapter); }
