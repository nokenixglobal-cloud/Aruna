//======================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\unit-konfigurasi\index.tsx
//======================================================================
import { useLocalSearchParams } from 'expo-router';
import { ConfigurationContextRoute, type ConfigurationContext } from '@/features/tenant-unit/configuration/routes/ConfigurationContextRoute';
import { ConfigurationHubScreen } from '@/features/tenant-unit/configuration/screens/ConfigurationHubScreen';

export default function UnitConfigurationRoute() {
  const { contextUuid, mode, contextName, companyId } = useLocalSearchParams<{ contextUuid: string; mode?: string; contextName?: string; companyId?: string }>();
  const fallbackContext: ConfigurationContext | undefined = mode === 'TENANT' || mode === 'UNIT'
    ? { mode, name: contextName || (mode === 'TENANT' ? 'Tenant' : 'Unit usaha'), companyId: companyId || null }
    : undefined;
  return (
    <ConfigurationContextRoute contextUuid={contextUuid} fallbackContext={fallbackContext}>
      {(context) => <ConfigurationHubScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} companyId={context.companyId} />}
    </ConfigurationContextRoute>
  );
}