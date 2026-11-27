//============================================================================
//apps\mobile\src\components\marketplace\products\DiscoveryProductSections.tsx
//============================================================================
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { MarketplaceProductSectionHeading } from '@/components/marketplace/products/MarketplaceProductSectionHeading';
import { fetchProductDiscovery, productImageUrl, type Product } from '@/lib/api';
import { useTheme } from '@/theme';

type DiscoveryProductSectionsProps = {
  onProductPress: (product: Product) => void;
  onSectionLayout?: (key: 'popular' | 'secondary', title: string, icon: string, y: number) => void;
};

let sessionSeed = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function sessionShuffle(items: Product[]) {
  const hash = (value: string) => {
    let result = 2166136261;
    for (const character of value) {
      result ^= character.charCodeAt(0);
      result = Math.imul(result, 16777619);
    }
    return result >>> 0;
  };
  return [...items].sort((a, b) => hash(`${sessionSeed}:${a.id}`) - hash(`${sessionSeed}:${b.id}`));
}

export function DiscoveryProductSections({ onProductPress, onSectionLayout }: DiscoveryProductSectionsProps) {
  const { palette, tokens } = useTheme();
  const colors = { text: tokens.foreground, accent: palette.primary };
  const [popular, setPopular] = useState<Product[]>([]);
  const [bestSelling, setBestSelling] = useState<Product[]>([]);
  const [newest, setNewest] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const rootTop = useRef(0);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchProductDiscovery('POPULAR', 40),
      fetchProductDiscovery('BEST_SELLING', 20),
      fetchProductDiscovery('NEWEST', 20),
    ]).then(([popularResult, bestResult, newestResult]) => {
      if (!active) return;
      setPopular(popularResult.status === 'fulfilled' ? sessionShuffle(popularResult.value) : []);
      setBestSelling(bestResult.status === 'fulfilled' ? bestResult.value : []);
      setNewest(newestResult.status === 'fulfilled' ? newestResult.value : []);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  if (loading && !popular.length && !bestSelling.length && !newest.length) {
    return <View onLayout={(event) => { rootTop.current = event.nativeEvent.layout.y; }} style={styles.loading}><ActivityIndicator color={colors.accent} size="small" /></View>;
  }

  const secondaryProducts = bestSelling.length > 0 ? bestSelling : newest;
  const secondaryTitle = bestSelling.length > 0 ? 'Produk Terlaris' : 'Produk terbaru';
  const secondarySubtitle = bestSelling.length > 0
    ? 'Pilihan dengan transaksi terbanyak.'
    : 'Produk baru dari penjual Aruna.';
  return (
    <View onLayout={(event) => { rootTop.current = event.nativeEvent.layout.y; }} style={styles.container}>
      {popular.length > 0 && <ProductSection sectionKey="popular" title="Produk Terpopuler" subtitle="Pilihan populer pembeli." icon="✦" products={popular} onProductPress={onProductPress} onLayout={(y) => onSectionLayout?.('popular', 'Produk Terpopuler', '✦', rootTop.current + y)} />}
      {secondaryProducts.length > 0 && <ProductSection sectionKey="secondary" title={secondaryTitle} subtitle={secondarySubtitle} icon={bestSelling.length > 0 ? '◆' : '↗'} products={secondaryProducts} badgeOverride={bestSelling.length > 0 ? 'Best Seller' : 'New'} onProductPress={onProductPress} onLayout={(y) => onSectionLayout?.('secondary', secondaryTitle, bestSelling.length > 0 ? '◆' : '↗', rootTop.current + y)} />}
    </View>
  );
}

type ProductSectionProps = {
  sectionKey: 'popular' | 'secondary';
  title: string;
  subtitle: string;
  icon: string;
  products: Product[];
  badgeOverride?: string;
  onProductPress: (product: Product) => void;
  onLayout: (y: number) => void;
};

function ProductSection({ sectionKey, title, subtitle, icon, products, badgeOverride, onProductPress, onLayout }: ProductSectionProps) {
  const left = products.slice(0, 20).filter((_, index) => index % 2 === 0);
  const right = products.slice(0, 20).filter((_, index) => index % 2 === 1);
  return (
    <View nativeID={`product-section-${sectionKey}`} onLayout={(event) => onLayout(event.nativeEvent.layout.y)} style={styles.section}>
      <MarketplaceProductSectionHeading title={title} subtitle={subtitle} icon={icon} />
      <View style={styles.columns}>
        <View style={styles.column}>{left.map((product) => <ProductCard key={`left-${product.product_source}-${product.id}`} product={product} imageUrl={productImageUrl(product)} badgeOverride={badgeOverride} onPress={() => onProductPress(product)} />)}</View>
        <View style={styles.column}>{right.map((product) => <ProductCard key={`right-${product.product_source}-${product.id}`} product={product} imageUrl={productImageUrl(product)} badgeOverride={badgeOverride} onPress={() => onProductPress(product)} />)}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 18, marginBottom: 16 },
  loading: { minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  section: { gap: 10 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  column: { flex: 1, minWidth: 0, gap: 8 },
});
