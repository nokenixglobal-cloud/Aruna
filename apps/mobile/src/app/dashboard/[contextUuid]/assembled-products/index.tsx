//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\assembled-products\index.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { AssembledContextRoute } from '@/features/tenant-unit/assembled-products/routes/AssembledContextRoute';
import { AssembledProductsScreen } from '@/features/tenant-unit/assembled-products';
export default function AssembledProductsRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <AssembledContextRoute contextUuid={contextUuid}>{(context) => <AssembledProductsScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</AssembledContextRoute>; }
