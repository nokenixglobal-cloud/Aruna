//========================================================================
//apps\mobile\src\features\tenant-unit\customers\hooks\useCustomerTypes.ts
//========================================================================
import { useCallback, useEffect, useState } from 'react';
import { getCustomerTypes } from '../services/customer.service';
import type { CustomerMode, CustomerTypeOption } from '../types/customer.types';

type Params = { token: string | null; mode: CustomerMode | null; tenantId?: string | null; companyId?: string | null; unitUuid?: string | null; enabled?: boolean };

export function useCustomerTypes({ token, mode, tenantId, companyId, unitUuid, enabled = true }: Params) {
  const [types, setTypes] = useState<CustomerTypeOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    if (!enabled || !token || !mode || (mode === 'TENANT' ? !tenantId : !companyId)) {
      setTypes([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try { setTypes(await getCustomerTypes(token, { mode, tenantId, companyId, unitUuid: mode === 'TENANT' ? null : unitUuid })); }
    catch (cause) { setTypes([]); setError(cause instanceof Error ? cause.message : 'Customer Type gagal dimuat.'); }
    finally { setLoading(false); }
  }, [companyId, enabled, mode, tenantId, token, unitUuid]);
  useEffect(() => { void load(); }, [load]);
  return { types, loading, error, reload: load };
}
