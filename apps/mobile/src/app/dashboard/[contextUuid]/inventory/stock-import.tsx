//==========================================================================
//
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { InventoryContextRoute, StockImportScreen } from '@/features/tenant-unit/inventory';
export default function StockImportRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <InventoryContextRoute contextUuid={contextUuid}>{(context) => <StockImportScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</InventoryContextRoute>; }
