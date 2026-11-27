//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\stock-in\create.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, StockInRoute } from '@/features/tenant-unit/inventory';
export default function StockInCreateRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <StockInRoute contextUuid={contextUuid} mode={context.mode} contextName={context.name} create />}</InventoryContextRoute>; }
