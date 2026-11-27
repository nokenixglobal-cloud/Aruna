//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\assembled-products\[assembledProductId]\edit.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { AssembledContextRoute } from '@/features/tenant-unit/assembled-products/routes/AssembledContextRoute';
import { AssembledProductFormScreen } from '@/features/tenant-unit/assembled-products';
export default function EditAssembledProductRoute() { const { contextUuid, assembledProductId } = useLocalSearchParams<{ contextUuid: string; assembledProductId: string }>(); return <AssembledContextRoute contextUuid={contextUuid}>{(context) => <AssembledProductFormScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} productId={assembledProductId} />}</AssembledContextRoute>; }
