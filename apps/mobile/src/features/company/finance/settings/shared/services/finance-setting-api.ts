//========================================================================================
//apps\mobile\src\features\company\finance\settings\shared\services\finance-setting-api.ts
//========================================================================================
import { apiRequest } from '@/lib/api';

export function financeSettingRequest(token: string, path: string, method = 'GET', body?: unknown, password?: string) {
  return apiRequest<unknown>(path, token, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }), ...(password ? { headers: { Authorization: `Tenant ${password}` } } : {}) });
}
