//==========================================================================
//apps\mobile\src\features\tenant-unit\rfq-center\routes\RFQContextRoute.tsx
//==========================================================================
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { fetchDashboardSummary } from '@/lib/api';
import { useTheme } from '@/theme';
import { RFQCenterScreen, type RFQCenterContextMode, type RFQCenterSection } from '@/features/rfq-center';

type ContextState = { mode: RFQCenterContextMode };

export function RFQContextRoute({ contextUuid, section }: { contextUuid?: string | string[]; section: RFQCenterSection }) {
  const uuid = Array.isArray(contextUuid) ? contextUuid[0] : contextUuid;
  const { token, user, loading: authLoading } = useAuth();
  const { tokens } = useTheme();
  const [context, setContext] = useState<ContextState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!token || !uuid) { setLoading(false); return; }
    let active = true;
    setContext(null);
    setLoading(true);
    setError(false);
    void fetchDashboardSummary(token, uuid)
      .then(({ context: value }) => {
        if (!active) return;
        if (value.scope === 'TENANT') setContext({ mode: 'TENANT' });
        else if (value.scope === 'UNIT') setContext({ mode: 'UNIT' });
        else setError(true);
      })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, uuid]);

  if (authLoading || loading) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.background }}><ActivityIndicator color={tokens.foreground} /></View>;
  if (!token || !user) return <Redirect href="/login" />;
  if (!uuid || error || !context) return <Redirect href="/products" />;
  return <RFQCenterScreen section={section} contextMode={context.mode} contextUuid={uuid} />;
}
