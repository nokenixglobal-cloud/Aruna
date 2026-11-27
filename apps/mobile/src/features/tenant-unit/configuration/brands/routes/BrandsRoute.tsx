//================================================================================
//apps\mobile\src\features\tenant-unit\configuration\brands\routes\BrandsRoute.tsx
//================================================================================
import { useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '../../routes/ConfigurationContextRoute';
import { BrandsScreen } from '../screens/BrandsScreen';

export function BrandsRoute() {
  const params = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string; companyId?: string }>();
  const activeMode: ConfigurationContext['mode'] = params.mode === 'UNIT' ? 'UNIT' : 'TENANT';
  const fallback: ConfigurationContext = { mode: activeMode, name: params.contextName || (activeMode === 'TENANT' ? 'Tenant' : 'Unit usaha'), companyId: params.companyId || null };
  return <ConfigurationContextRoute contextUuid={params.contextUuid} fallbackContext={fallback}>
    {(context) => <BrandsScreen contextUuid={params.contextUuid} contextName={context.name} mode={context.mode} />}
  </ConfigurationContextRoute>;
}
