//=======================================================================
//apps\mobile\src\components\marketplace\products\ProductImageGallery.tsx
//=======================================================================

import { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { API_ORIGIN, type Product } from '@/lib/api';
import { useTheme } from '@/theme';

type ProductImageGalleryProps = { product: Product };

function toImageUrl(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const path = value.trim();
  if (/^(https?:|data:)/i.test(path)) return path;
  return `${API_ORIGIN}/${path.replace(/^\/+/, '')}`;
}

export function ProductImageGallery({ product }: ProductImageGalleryProps) {
  const { tokens } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = Math.min(screenWidth - 16, 520);
  const colors = { background: tokens.surfaceSoft, border: tokens.border, muted: tokens.textSoft, text: tokens.foreground };
  const images = useMemo(() => {
    const candidates = [product.image_url, ...(Array.isArray(product.gallery) ? product.gallery : [])]
      .map((entry: any) => toImageUrl(typeof entry === 'string' ? entry : entry?.url ?? entry?.image_url))
      .filter((entry): entry is string => Boolean(entry));
    return [...new Set(candidates)];
  }, [product.gallery, product.image_url]);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <View>
      <View style={[styles.frame, { width: cardWidth, backgroundColor: colors.background, borderColor: colors.border }]}>
        {images.length ? <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={(event) => {
          const nextIndex = Math.round(event.nativeEvent.contentOffset.x / cardWidth);
          setActiveIndex(Math.max(0, Math.min(nextIndex, images.length - 1)));
        }}>
          {images.map((uri, index) => <Image key={`${uri}-${index}`} source={{ uri }} resizeMode="contain" style={{ width: cardWidth, height: cardWidth }} />)}
        </ScrollView> : <Text style={[styles.fallback, { color: colors.muted }]}>ARUNA</Text>}
        {images.length > 1 && <View style={styles.counter}><Text style={styles.counterText}>{activeIndex + 1} / {images.length}</Text></View>}
      </View>
      {images.length > 1 && <View style={styles.dots}>{images.map((_, index) => <View key={index} style={[styles.dot, { backgroundColor: index === activeIndex ? colors.text : colors.border }]} />)}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { aspectRatio: 1, maxWidth: 520, alignSelf: 'center', overflow: 'hidden', borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  fallback: { fontSize: 18, fontWeight: '800', letterSpacing: 2 },
  counter: { position: 'absolute', right: 10, bottom: 10, borderRadius: 20, backgroundColor: '#111827B8', paddingHorizontal: 10, paddingVertical: 5 },
  counterText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 8 },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
