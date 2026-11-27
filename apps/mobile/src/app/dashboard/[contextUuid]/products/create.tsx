//===============================================================
//apps\mobile\src\app\dashboard\[contextUuid]\products\create.tsx
//===============================================================
import { useLocalSearchParams } from 'expo-router';
import { ProductContextRoute, ProductFormScreen } from '@/features/tenant-unit/products';
export default function ProductCreateRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <ProductContextRoute contextUuid={contextUuid}>{(context) => <ProductFormScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</ProductContextRoute>; }
