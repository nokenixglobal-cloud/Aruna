//==========================================================================
//apps\mobile\src\app\dashboard\[contextUuid]\products\[productId]\variants\index.tsx
//==========================================================================
import { useLocalSearchParams } from 'expo-router';
import { ProductContextRoute, ProductVariantsScreen } from '@/features/tenant-unit/products';
export default function ProductVariantsRoute() { const { contextUuid, productId } = useLocalSearchParams<{ contextUuid: string; productId: string }>(); return <ProductContextRoute contextUuid={contextUuid}>{(context) => <ProductVariantsScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} productId={productId} />}</ProductContextRoute>; }
