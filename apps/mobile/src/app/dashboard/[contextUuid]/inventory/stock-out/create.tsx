//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\inventory\stock-out\create.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, InventoryMovementFormScreen } from '@/features/tenant-unit/inventory';
export default function StockOutCreateRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <InventoryMovementFormScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} area="stock-out" />}</InventoryContextRoute>; }
