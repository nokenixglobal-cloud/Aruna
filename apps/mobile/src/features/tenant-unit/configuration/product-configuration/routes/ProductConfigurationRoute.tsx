import { useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '../../routes/ConfigurationContextRoute';
import { ProductConfigurationScreen } from '../screens/ProductConfigurationScreen';

export function ProductConfigurationRoute() {
  const params = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string; companyId?: string }>();
  const mode: ConfigurationContext['mode'] = params.mode === 'UNIT' ? 'UNIT' : 'TENANT';
  const fallback: ConfigurationContext = { mode, name: params.contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha'), companyId: params.companyId || null };
  return <ConfigurationContextRoute contextUuid={params.contextUuid} fallbackContext={fallback}>
    {(context) => <ProductConfigurationScreen contextUuid={params.contextUuid} contextName={context.name} mode={context.mode} companyId={context.companyId} />}
  </ConfigurationContextRoute>;
}
