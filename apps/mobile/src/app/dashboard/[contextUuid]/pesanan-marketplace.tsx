//===================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\pesanan-marketplace.tsx
//===================================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { MarketplaceOrdersScreen } from '@/features/tenant-unit/marketplace-orders';
import { useAuth } from '@/contexts/auth-context';
import { fetchDashboardSummary } from '@/lib/api';
import { useTheme } from '@/theme';

export default function ContextMarketplaceOrdersRoute() {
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
    void fetchDashboardSummary(token, contextUuid).then((summary) => {
      if (!active) return;
      const scope = summary.context.scope;
      if (scope === 'TENANT') setContext({ mode: 'TENANT', name: String(summary.context.tenantName ?? 'Tenant') });
      else if (scope === 'UNIT') setContext({ mode: 'UNIT', name: String(summary.context.unitName ?? summary.context.unit_name ?? 'Unit usaha') });
      else setError(true);
    }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contextUuid, token]);

  if (authLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || error) return <Redirect href="/products" />;
  if (loading || !context) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  return <MarketplaceOrdersScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />;
}
