//==============================================================================================
//apps\mobile\src\features\company\finance\settings\metode-pembayaran\hooks\usePaymentMethods.ts
//==============================================================================================
import { useFinanceSettingResource } from '../../shared/hooks/useFinanceSettingResource';
import { listPaymentMethodOptions, listPaymentMethods, savePaymentMethod, togglePaymentMethod } from '../services/payment-method.service';
const adapter = { list: listPaymentMethods, options: (token: string) => listPaymentMethodOptions(token), save: savePaymentMethod, toggle: togglePaymentMethod };
export function usePaymentMethods(token?: string | null, companyId?: string | null) { return useFinanceSettingResource(token, companyId, adapter); }
