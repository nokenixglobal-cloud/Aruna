//=======================================================
//apps\mobile\src\app\dashboard\[contextUuid]\pesanan.tsx
//=======================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { OrdersScreen } from '@/features/tenant-unit/orders';
import { useAuth } from '@/contexts/auth-context';
import { fetchDashboardSummary, fetchPublicStoreProfile } from '@/lib/api';
import { useTheme } from '@/theme';

export default function ContextOrdersRoute() {
  const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>();
  const { token, user, loading: authLoading } = useAuth();
  const { tokens } = useTheme();
  const [context, setContext] = useState<{ mode: 'TENANT' | 'UNIT'; name?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token || !contextUuid) return;
    let active = true;
    setLoading(true); setContext(null); setError(false);
    void fetchDashboardSummary(token, contextUuid).then(async (summary) => {
      if (!active) return;
      const scope = summary.context.scope;
      if (scope === 'TENANT') {
        const store = await fetchPublicStoreProfile('tenant', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'TENANT', name: String(store?.name || summary.context.tenantName || summary.context.tenant_name || user?.tenant_name || user?.tenantName || '') });
      }
      else if (scope === 'UNIT') {
        const store = await fetchPublicStoreProfile('unit', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'UNIT', name: String(store?.name || summary.context.unitName || summary.context.unit_name || summary.context.companyUnitName || summary.context.company_unit_name || '') });
      }
      else setError(true);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contextUuid, token]);

  if (authLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || error) return <Redirect href="/products" />;
  if (loading || !context) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  return <OrdersScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />;
}
