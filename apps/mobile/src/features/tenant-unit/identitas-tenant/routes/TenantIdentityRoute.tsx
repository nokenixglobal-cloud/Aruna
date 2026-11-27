//=======================================================================================
//
//=======================================================================================
import { useLocalSearchParams } from 'expo-router';
import { TenantIdentityScreen } from '../screens/TenantIdentityScreen';

export function TenantIdentityRoute() {
  const params = useLocalSearchParams<{ contextUuid?: string | string[] }>();
  const contextUuid = Array.isArray(params.contextUuid) ? params.contextUuid[0] : params.contextUuid;
  return <TenantIdentityScreen contextUuid={String(contextUuid ?? '').trim()} />;
}
