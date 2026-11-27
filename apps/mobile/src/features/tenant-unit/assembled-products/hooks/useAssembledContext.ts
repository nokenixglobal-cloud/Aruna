//====================================================================================
//apps\mobile\src\features\tenant-unit\assembled-products\hooks\useAssembledContext.ts
//====================================================================================
import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '@/lib/api';
import type { AssembledMode } from '../types/assembledProduct.types';
export function useAssembledContext(token: string | null, contextUuid?: string) {
  const [context, setContext] = useState<{ mode: AssembledMode; name: string } | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(false);
  useEffect(() => { if (!token || !contextUuid) { setLoading(false); setError(true); return; } let active = true; setLoading(true); setError(false); void fetchDashboardSummary(token, contextUuid).then((summary) => { if (!active) return; const value = summary.context; if (value.scope === 'TENANT') setContext({ mode: 'TENANT', name: String(value.tenantName ?? value.tenant_name ?? 'Tenant') }); else if (value.scope === 'UNIT') setContext({ mode: 'UNIT', name: String(value.unitName ?? value.unit_name ?? 'Unit usaha') }); else setError(true); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [contextUuid, token]);
  return { context, loading, error };
}
