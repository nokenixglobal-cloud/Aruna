//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\assembled-products\[assembledProductId]\detail.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { AssembledContextRoute } from '@/features/tenant-unit/assembled-products/routes/AssembledContextRoute';
import { AssembledProductDetailScreen } from '@/features/tenant-unit/assembled-products';
export default function AssembledProductDetailRoute() { const { contextUuid, assembledProductId } = useLocalSearchParams<{ contextUuid: string; assembledProductId: string }>(); return <AssembledContextRoute contextUuid={contextUuid}>{(context) => <AssembledProductDetailScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} productId={assembledProductId} />}</AssembledContextRoute>; }
