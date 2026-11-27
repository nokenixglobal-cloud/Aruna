//==================================================================
//apps\mobile\src\features\tenant-unit\penjualan\hooks\usePosData.ts
//==================================================================
import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardSummary, fetchPublicStoreProfile } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { fetchPendingPosOrders, fetchPosCashAccounts, fetchPosProducts, fetchPosSettings } from '../services/penjualan.service';
import type { PosCashAccount, PosOrder, PosProduct, PosScope, PosSettings } from '../types/penjualan.types';

const EMPTY_SETTINGS: PosSettings = { taxRate: 0, serviceRate: 0, defaultDiscount: 0 };

export function usePosData(contextUuid: string) {
  const { token, user } = useAuth();
  const [scope, setScope] = useState<PosScope | null>(null);
  const [products, setProducts] = useState<PosProduct[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [orders, setOrders] = useState<PosOrder[]>([]);
  const [accounts, setAccounts] = useState<PosCashAccount[]>([]);
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [contextName, setContextName] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (refresh = false) => {
    if (!token || !contextUuid) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const summary = await fetchDashboardSummary(token, contextUuid);
      if (String(summary.context.contextUuid) !== String(contextUuid)) throw new Error('Konteks penjualan tidak sesuai.');
      if (summary.context.scope !== 'TENANT' && summary.context.scope !== 'UNIT') throw new Error('Penjualan POS hanya tersedia pada dashboard tenant atau unit usaha.');
      const nextScope = summary.context.scope;
      setScope(nextScope);
      const resolvedCompanyId = summary.context.companyId ?? (user?.company_id ? String(user.company_id) : null);
      setCompanyId(resolvedCompanyId);
      const context = summary.context as Record<string, any>;
      const profile = await fetchPublicStoreProfile(nextScope === 'TENANT' ? 'tenant' : 'unit', contextUuid).catch(() => null);
      const activeContextName = nextScope === 'TENANT'
        ? profile?.name || context.tenantName || context.tenant_name || user?.tenant_name || user?.tenantName
        : profile?.name || context.unitName || context.unit_name || context.companyUnitName || context.company_unit_name;
      setContextName(String(activeContextName ?? ''));
      const [nextProducts, nextSettings, nextOrders, nextAccounts] = await Promise.all([
        fetchPosProducts(token, nextScope, contextUuid),
        fetchPosSettings(token, nextScope, contextUuid),
        fetchPendingPosOrders(token, nextScope, contextUuid).catch(() => []),
        fetchPosCashAccounts(token, nextScope, contextUuid).catch(() => []),
      ]);
      setProducts(nextProducts);
      setSettings(nextSettings);
      setOrders(nextOrders);
      setAccounts(nextAccounts);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Data penjualan gagal dimuat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contextUuid, token, user?.company_id]);

  useEffect(() => { void load(); }, [load]);

  return { scope, products, companyId, orders, accounts, settings, contextName, loading, refreshing, error, reload: () => load(true) };
}
