//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\stock-opname\index.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, StockOpnameScreen } from '@/features/tenant-unit/inventory';
export default function StockOpnameRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <StockOpnameScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</InventoryContextRoute>; }
