//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\assembled-products\create.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { AssembledContextRoute } from '@/features/tenant-unit/assembled-products/routes/AssembledContextRoute';
import { AssembledProductFormScreen } from '@/features/tenant-unit/assembled-products';
export default function CreateAssembledProductRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <AssembledContextRoute contextUuid={contextUuid}>{(context) => <AssembledProductFormScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</AssembledContextRoute>; }
