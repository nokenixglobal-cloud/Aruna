//============================================================================
//
//============================================================================
import { Redirect, useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '../../routes/ConfigurationContextRoute';
import { CashAccountsScreen } from '../screens/CashAccountsScreen';

export function CashAccountsRoute() {
  const params = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string; companyId?: string }>();
  const mode: ConfigurationContext['mode'] = params.mode === 'UNIT' ? 'UNIT' : 'TENANT';
  const fallback: ConfigurationContext = { mode, name: params.contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha'), companyId: params.companyId || null };
  return <ConfigurationContextRoute contextUuid={params.contextUuid} fallbackContext={fallback}>
    {(context) => context.mode === 'TENANT'
      ? <CashAccountsScreen contextUuid={params.contextUuid} contextName={context.name} />
      : <Redirect href={`/dashboard/${encodeURIComponent(params.contextUuid)}/unit-konfigurasi` as any} />}
  </ConfigurationContextRoute>;
}
