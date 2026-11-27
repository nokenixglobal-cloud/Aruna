//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\unit-konfigurasi\[feature].tsx
//==========================================================================
import { Redirect, useLocalSearchParams } from 'expo-router';

export default function UnitConfigurationFeatureRoute() {
  const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>();
  return <Redirect href={`/dashboard/${encodeURIComponent(contextUuid)}/unit-konfigurasi` as any} />;
}
