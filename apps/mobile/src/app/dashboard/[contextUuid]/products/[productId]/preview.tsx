//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\products\[productId]\preview.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { ProductContextRoute, ProductPreviewScreen } from '@/features/tenant-unit/products';
export default function ProductPreviewRoute() { const { contextUuid, productId } = useLocalSearchParams<{ contextUuid: string; productId: string }>(); return <ProductContextRoute contextUuid={contextUuid}>{(context) => <ProductPreviewScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} productId={productId} />}</ProductContextRoute>; }
