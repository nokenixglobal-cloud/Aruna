//=======================================================================================
//apps\mobile\src\features\tenant-unit\configuration\routes\ConfigurationContextRoute.tsx
//=======================================================================================
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { fetchDashboardSummary } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
export type ConfigurationContext = { mode: 'TENANT' | 'UNIT'; name: string; companyId?: string | null };
export function ConfigurationContextRoute({ contextUuid, fallbackContext, children }: { contextUuid?: string; fallbackContext?: ConfigurationContext; children: (context: ConfigurationContext) => ReactNode }) {
  const { token, user, loading: authLoading } = useAuth(); const { tokens } = useTheme(); const [context, setContext] = useState<ConfigurationContext | null>(fallbackContext ?? null); const [loading, setLoading] = useState(!fallbackContext); const [error, setError] = useState(false);
  useEffect(() => {
    if (authLoading) return;
    if (!token) { setLoading(false); return; }
    if (fallbackContext) { setContext(fallbackContext); setError(false); setLoading(false); return; }
    // Wait for Expo Router's parent dynamic parameter before treating this route as invalid.
    if (!contextUuid) { setLoading(true); return; }
    let active = true;
    setLoading(true);
    setError(false);
    void fetchDashboardSummary(token, contextUuid).then((summary) => {
      if (!active) return;
      const data = summary.context;
      const companyValue = data.companyId ?? data.company_id ?? user?.company_id ?? user?.company_uuid;
      const companyId = companyValue == null ? null : String(companyValue);
      if (data.scope === 'TENANT') setContext({ mode: 'TENANT', name: String(data.tenantName ?? data.tenant_name ?? 'Tenant'), companyId });
      else if (data.scope === 'UNIT') setContext({ mode: 'UNIT', name: String(data.unitName ?? data.unit_name ?? 'Unit usaha'), companyId });
      else setError(true);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authLoading, contextUuid, fallbackContext?.mode, fallbackContext?.name, fallbackContext?.companyId, token, user?.company_id, user?.company_uuid]);
  if (authLoading || loading) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (error || !context) return <Redirect href="/products" />;
  return <>{children(context)}</>;
}