//======================================================================
//apps\mobile\src\components\marketplace\products\RelatedProductsRow.tsx
//======================================================================

import { StyleSheet, View } from 'react-native';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { MarketplaceProductSectionHeading } from '@/components/marketplace/products/MarketplaceProductSectionHeading';
import { productImageUrl, type Product } from '@/lib/api';

type RelatedProductsRowProps = {
  sectionKey: 'same-store' | 'similar';
  title: string;
  icon: string;
  products: Product[];
  onProductPress: (product: Product) => void;
  subtitle: string;
  onHeaderPress?: () => void;
  onSectionLayout?: (key: 'same-store' | 'similar', title: string, icon: string, y: number) => void;
};

export function RelatedProductsRow({ sectionKey, title, icon, subtitle, products, onProductPress, onHeaderPress, onSectionLayout }: RelatedProductsRowProps) {
  const left = products.filter((_, index) => index % 2 === 0);
  const right = products.filter((_, index) => index % 2 === 1);
  if (!products.length) return null;
  return (
    <View onLayout={(event) => onSectionLayout?.(sectionKey, title, icon, event.nativeEvent.layout.y)} style={styles.section}>
      <MarketplaceProductSectionHeading title={title} subtitle={subtitle} icon={icon} onPress={onHeaderPress} />
      <View style={styles.columns}>
        <View style={styles.column}>{left.map((product) => <ProductCard key={`left-${product.product_source}-${product.id}`} product={product} imageUrl={productImageUrl(product)} onPress={() => onProductPress(product)} />)}</View>
        <View style={styles.column}>{right.map((product) => <ProductCard key={`right-${product.product_source}-${product.id}`} product={product} imageUrl={productImageUrl(product)} onPress={() => onProductPress(product)} />)}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  column: { flex: 1, minWidth: 0, gap: 8 },
});
