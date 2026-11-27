//==============================================================
//apps\mobile\src\app\dashboard\[contextUuid]\products\index.tsx
//==============================================================
import { useLocalSearchParams } from 'expo-router';
import { ProductContextRoute, ProductsScreen } from '@/features/tenant-unit/products';
export default function ProductsRoute() { const { contextUuid } = useLocalSearchParams<{ contextUuid: string }>(); return <ProductContextRoute contextUuid={contextUuid}>{(context) => <ProductsScreen contextUuid={contextUuid} mode={context.mode} contextName={context.name} />}</ProductContextRoute>; }
