import { Redirect, useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '../../routes/ConfigurationContextRoute';
import { PaymentMethodsScreen } from '../screens/PaymentMethodsScreen';

export function PaymentMethodsRoute() {
  const params = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string }>();
  const fallback: ConfigurationContext = { mode: params.mode === 'UNIT' ? 'UNIT' : 'TENANT', name: params.contextName || 'Tenant' };
  return <ConfigurationContextRoute contextUuid={params.contextUuid} fallbackContext={fallback}>
    {(context) => context.mode === 'TENANT' ? <PaymentMethodsScreen contextUuid={params.contextUuid} contextName={context.name} /> : <Redirect href={`/dashboard/${encodeURIComponent(params.contextUuid)}/unit-konfigurasi` as any} />}
  </ConfigurationContextRoute>;
}
