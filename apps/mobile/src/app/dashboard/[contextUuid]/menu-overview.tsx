//=============================================================
//apps\mobile\src\app\dashboard\[contextUuid]\menu-overview.tsx
//=============================================================
import { useLocalSearchParams } from 'expo-router';
import { TenantMenuOverviewScreen } from '@/features/tenant-unit/menu-overview';
export default function TenantMenuOverviewRoute() { const { contextUuid, menuKey } = useLocalSearchParams<{ contextUuid: string; menuKey: string }>(); return <TenantMenuOverviewScreen contextUuid={contextUuid} menuKey={menuKey} />; }
