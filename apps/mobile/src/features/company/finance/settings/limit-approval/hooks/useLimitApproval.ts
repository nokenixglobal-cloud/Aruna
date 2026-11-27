//==========================================================================================
//apps\mobile\src\features\company\finance\settings\limit-approval\hooks\useLimitApproval.ts
//==========================================================================================
import { useFinanceSettingResource } from '../../shared/hooks/useFinanceSettingResource';
import { listCompanyRoles, listLimitApprovals, saveLimitApproval, toggleLimitApproval } from '../services/limit-approval.service';
const adapter = { list: listLimitApprovals, options: listCompanyRoles, save: saveLimitApproval, toggle: toggleLimitApproval };
export function useLimitApproval(token?: string | null, companyId?: string | null) { return useFinanceSettingResource(token, companyId, adapter); }
