//========================================================
//apps\mobile\src\app\dashboard\[contextUuid]\customer.tsx
//========================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { CustomerManagementScreen } from '@/features/tenant-unit/customers';
import { useAuth } from '@/contexts/auth-context';
import { fetchDashboardSummary, fetchPublicStoreProfile } from '@/lib/api';
import { useTheme } from '@/theme';

function toOptionalIdentifier(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

export default function ContextCustomersRoute() {
  const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>();
  const { token, user, loading: authLoading } = useAuth();
  const { tokens } = useTheme();
  const [context, setContext] = useState<{ mode: 'TENANT' | 'UNIT'; tenantId?: string; companyId?: string; name?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token || !contextUuid) return;
    let active = true;
    setLoading(true);
    setContext(null);
    setError(false);
    void fetchDashboardSummary(token, contextUuid).then(async (summary) => {
      if (!active) return;
      const scope = summary.context.scope;
      if (scope === 'TENANT') {
        const store = await fetchPublicStoreProfile('tenant', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'TENANT', tenantId: contextUuid, name: String(store?.name ?? summary.context.tenantName ?? summary.context.tenant_name ?? summary.context.name ?? user?.tenant_name ?? user?.tenantName ?? '') });
      }
      else if (scope === 'UNIT') {
        const store = await fetchPublicStoreProfile('unit', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'UNIT', companyId: toOptionalIdentifier(summary.context.companyId) ?? toOptionalIdentifier(summary.context.company_id) ?? toOptionalIdentifier(user?.company_id) ?? toOptionalIdentifier(user?.company_uuid), name: String(store?.name ?? summary.context.unitName ?? summary.context.unit_name ?? summary.context.companyUnitName ?? summary.context.company_unit_name ?? summary.context.name ?? '') });
      }
      else setError(true);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contextUuid, token, user?.company_id]);

  if (authLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || error) return <Redirect href="/products" />;
  if (loading || !context) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  return <CustomerManagementScreen mode={context.mode} tenantId={context.tenantId} companyId={context.companyId} unitUuid={context.mode === 'UNIT' ? contextUuid : null} contextName={context.name} />;
}
