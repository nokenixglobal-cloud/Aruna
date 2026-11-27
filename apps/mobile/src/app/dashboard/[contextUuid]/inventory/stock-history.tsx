//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\stock-history.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, InventoryMovementScreen } from '@/features/tenant-unit/inventory';
export default function StockHistoryRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <InventoryMovementScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} area="stock-history" />}</InventoryContextRoute>; }
