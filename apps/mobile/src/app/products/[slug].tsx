//=======================================
//apps\mobile\src\app\products\[slug].tsx
//=======================================

import { useLocalSearchParams } from 'expo-router';
import { ProductDetailScreen } from '@/components/marketplace/products/ProductDetailScreen';

export default function ProductDetailRoute() {
  const params = useLocalSearchParams<{ slug?: string | string[]; source?: string | string[] }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const source = Array.isArray(params.source) ? params.source[0] : params.source;
  return <ProductDetailScreen slug={slug || ''} source={source} />;
}
