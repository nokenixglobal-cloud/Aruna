import { useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '../../routes/ConfigurationContextRoute';
import { ProductUnitsScreen } from '../screens/ProductUnitsScreen';

export function ProductUnitsRoute() {
  const params = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string }>();
  const mode: ConfigurationContext['mode'] = params.mode === 'UNIT' ? 'UNIT' : 'TENANT';
  const fallback: ConfigurationContext = { mode, name: params.contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha') };
  return <ConfigurationContextRoute contextUuid={params.contextUuid} fallbackContext={fallback}>
    {(context) => <ProductUnitsScreen contextUuid={params.contextUuid} contextName={context.name} mode={context.mode} />}
  </ConfigurationContextRoute>;
}
