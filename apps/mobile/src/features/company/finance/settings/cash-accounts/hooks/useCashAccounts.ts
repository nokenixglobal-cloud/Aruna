//========================================================================================
//apps\mobile\src\features\company\finance\settings\cash-accounts\hooks\useCashAccounts.ts
//========================================================================================
import { useFinanceSettingResource } from '../../shared/hooks/useFinanceSettingResource';
import { listCashAccounts, saveCashAccount, toggleCashAccount } from '../services/cash-account.service';
const adapter = { list: listCashAccounts, save: saveCashAccount, toggle: toggleCashAccount };
export function useCashAccounts(token?: string | null, companyId?: string | null) { return useFinanceSettingResource(token, companyId, adapter); }
