import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { OrderCreateScreen } from '@/features/tenant-unit/orders';
import type { OrderMode } from '@/features/tenant-unit/orders';
import { useAuth } from '@/contexts/auth-context';
import { fetchDashboardSummary, fetchPublicStoreProfile } from '@/lib/api';
import { useTheme } from '@/theme';

type CreateContext = { mode: OrderMode; name: string; companyId: string | null };

export default function ContextOrderCreateRoute() {
  const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>();
  const { token, user, loading: authLoading } = useAuth();
  const { tokens } = useTheme();
  const [context, setContext] = useState<CreateContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (!token || !contextUuid) return;
    let active = true;
    setLoading(true);
    setContext(null);
    setInvalid(false);
    void fetchDashboardSummary(token, contextUuid).then(async (summary) => {
      const scope = summary.context.scope;
      const rawCompanyId = summary.context.companyId ?? user?.company_id;
      const companyId = rawCompanyId ? String(rawCompanyId) : null;
      if (scope === 'TENANT') {
        const store = await fetchPublicStoreProfile('tenant', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'TENANT', companyId: null, name: String(store?.name || summary.context.tenantName || summary.context.tenant_name || user?.tenant_name || user?.tenantName || '') });
      } else if (scope === 'UNIT') {
        const store = await fetchPublicStoreProfile('unit', contextUuid).catch(() => null);
        if (!active) return;
        setContext({ mode: 'UNIT', companyId, name: String(store?.name || summary.context.unitName || summary.context.unit_name || summary.context.companyUnitName || summary.context.company_unit_name || '') });
      } else {
        setInvalid(true);
      }
    }).catch(() => { if (active) setInvalid(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [contextUuid, token, user]);

  if (authLoading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!contextUuid || invalid) return <Redirect href="/products" />;
  if (loading || !context) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator /></View>;
  return <OrderCreateScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} companyId={context.companyId} />;
}
