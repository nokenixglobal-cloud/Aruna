//====================================================================
//apps\mobile\src\features\tenant-unit\customers\hooks\useCustomers.ts
//====================================================================
import { useCallback, useEffect, useState } from 'react';
import { createCustomer, deleteCustomer, getCustomers, toggleCustomer, updateCustomer } from '../services/customer.service';
import type { Customer, CustomerFormValues, CustomerMode, CustomerSavePayload, CustomerScope } from '../types/customer.types';

type Params = {
  token: string | null;
  mode?: CustomerMode | null;
  scope?: CustomerScope | null;
  contextUuid?: string;
  tenantId?: string | null;
  companyId?: string | null;
  unitUuid?: string | null;
  search?: string;
  isActive?: boolean;
  enabled?: boolean;
};

export function useCustomers({ token, mode: modeProp, scope, contextUuid = '', tenantId: tenantProp, companyId, unitUuid: unitProp, search, isActive, enabled = true }: Params) {
  const mode = modeProp ?? scope ?? null;
  const tenantId = tenantProp ?? (mode === 'TENANT' ? contextUuid : null);
  const resolvedCompanyId = mode === 'TENANT' ? null : companyId;
  const unitUuid = unitProp ?? (mode === 'UNIT' ? contextUuid : null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!enabled || !token || !mode || (mode === 'TENANT' ? !tenantId : !resolvedCompanyId) || (mode === 'UNIT' && !unitUuid)) {
      setCustomers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      setCustomers(await getCustomers({ token, mode, tenantId, companyId: resolvedCompanyId, unitUuid, search, isActive }));
    } catch (cause) {
      setCustomers([]);
      setError(cause instanceof Error ? cause.message : 'Daftar customer gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [enabled, isActive, mode, resolvedCompanyId, search, tenantId, token, unitUuid]);

  useEffect(() => { void load(); }, [load]);

  const withSaving = useCallback(async <T,>(operation: () => Promise<T>) => {
    setSaving(true);
    setError('');
    try {
      const result = await operation();
      await load();
      return result;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Perubahan customer gagal disimpan.';
      setError(message);
      throw cause;
    } finally {
      setSaving(false);
    }
  }, [load]);

  const resolveMode = () => {
    if (!mode) throw new Error('Mode customer belum tersedia.');
    return mode;
  };
  const ownerFor = (unitOverride?: string | null) => ({ tenantId, companyId: resolvedCompanyId, unitUuid: unitOverride ?? unitUuid });
  const create = (values: CustomerFormValues, unitOverride?: string | null) => withSaving(() => createCustomer(token!, resolveMode(), ownerFor(unitOverride), values as CustomerSavePayload));
  const update = (id: string, values: CustomerFormValues, unitOverride?: string | null) => withSaving(() => updateCustomer(token!, id, resolveMode(), ownerFor(unitOverride), values as CustomerSavePayload));
  const remove = (id: string, unitOverride?: string | null) => withSaving(() => deleteCustomer(token!, id, resolveMode(), ownerFor(unitOverride)));
  const setActive = (customer: Customer, active: boolean) => withSaving(() => toggleCustomer(token!, customer.id, resolveMode(), ownerFor(customer.unit_uuid ?? unitUuid), active));

  return { customers, loading, saving, error, reload: load, create, update, remove, setActive };
}
