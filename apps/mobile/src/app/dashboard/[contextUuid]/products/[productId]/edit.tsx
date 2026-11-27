//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\products\[productId]\edit.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { ProductContextRoute, ProductFormScreen } from '@/features/tenant-unit/products';
export default function ProductEditRoute() { const { contextUuid, productId } = useLocalSearchParams<{ contextUuid: string; productId: string }>(); return <ProductContextRoute contextUuid={contextUuid}>{(context) => <ProductFormScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} productId={productId} />}</ProductContextRoute>; }
