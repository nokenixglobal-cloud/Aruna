//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\index.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, InventoryOverviewScreen } from '@/features/tenant-unit/inventory';
export default function InventoryRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <InventoryOverviewScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</InventoryContextRoute>; }
