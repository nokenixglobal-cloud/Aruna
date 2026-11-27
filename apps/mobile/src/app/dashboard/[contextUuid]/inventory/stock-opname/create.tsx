//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\stock-opname\create.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, StockOpnameScreen } from '@/features/tenant-unit/inventory';
export default function StockOpnameCreateRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <StockOpnameScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} create />}</InventoryContextRoute>; }
