//================================================================
//apps\mobile\src\components\marketplace\MarketplaceHeroBanner.tsx
//================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { fetchMarketplaceHeroBanners, API_ORIGIN, type MarketplaceHeroSlide } from '@/lib/api';
import { useTheme } from '@/theme';

const FALLBACK_SLIDE: MarketplaceHeroSlide = {
  id: 'marketplace-welcome',
  image_url: '',
  title: 'Temukan produk unggulan dari usaha lokal',
  subtitle: 'Jelajahi pilihan produk berkualitas dari tenant dan unit usaha di ARUNA.',
};

function getMarketplaceWebOrigin() {
  const configured = process.env.EXPO_PUBLIC_WEB_URL?.trim();
  try {
    const origin = new URL(configured || API_ORIGIN);
    if (!configured && origin.port === '4000') origin.port = '3000';
    return origin.origin;
  } catch {
    return API_ORIGIN;
  }
}

function resolveBannerImage(path: string) {
  const value = path.trim();
  if (!value) return '';
  const resolvePath = (pathname: string, suffix = '') => pathname.startsWith('/hero/')
    ? `${getMarketplaceWebOrigin()}${pathname}${suffix}`
    : `${API_ORIGIN}${pathname.startsWith('/') ? pathname : `/${pathname}`}${suffix}`;
  if (/^https?:\/\//i.test(value)) {
    try {
      const parsed = new URL(value);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return resolvePath(parsed.pathname, `${parsed.search}${parsed.hash}`);
    } catch { return value; }
    return value;
  }
  if (/^(data:|blob:|\/\/)/i.test(value)) return value.startsWith('//') ? `https:${value}` : value;
  return resolvePath(value);
}

export function MarketplaceHeroBanner() {
  const { width } = useWindowDimensions();
  const { palette, tokens } = useTheme();
  const listRef = useRef<FlatList<MarketplaceHeroSlide>>(null);
  const [slides, setSlides] = useState<MarketplaceHeroSlide[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const itemWidth = Math.max(0, width - 16);
  const items = useMemo(() => slides.length > 0 ? slides : [FALLBACK_SLIDE], [slides]);

  useEffect(() => {
    let active = true;
    fetchMarketplaceHeroBanners().then((rows) => { if (active) setSlides(rows); }).catch(() => { if (active) setSlides([]); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = setInterval(() => {
      const next = (activeIndex + 1) % items.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setActiveIndex(next);
    }, 6000);
    return () => clearInterval(timer);
  }, [activeIndex, items.length]);

  const openSlideAction = useCallback(async (url?: string | null) => {
    const target = String(url ?? '').trim();
    if (!target) return;
    if (target.startsWith('/') && !target.startsWith('//')) {
      router.push(target as Href);
      return;
    }
    try { await Linking.openURL(target); } catch { /* Keep the banner usable if a configured link cannot open. */ }
  }, []);

  const renderSlide = ({ item }: { item: MarketplaceHeroSlide }) => {
    const imageUri = resolveBannerImage(item.image_url);
    const imageFailed = !imageUri || failedImages[String(item.id)];
    const hasButton = Boolean(item.button_text && item.button_url);
    return (
      <View style={[styles.slide, { width: itemWidth, height: itemWidth * 5 / 16, backgroundColor: imageFailed ? palette.primary : tokens.surfaceSoft }]}>
        {!imageFailed && <Image
          source={{ uri: imageUri }}
          accessibilityLabel={item.image_alt || 'Banner marketplace ARUNA'}
          contentFit="contain"
          onError={() => setFailedImages((current) => ({ ...current, [String(item.id)]: true }))}
          style={[StyleSheet.absoluteFill, styles.bannerImage]}
        />}
        {!!(item.title || item.subtitle) && <View pointerEvents="none" style={[styles.copy, { right: hasButton ? 84 : 10 }]}>
          {!!item.title && <Text numberOfLines={1} style={styles.title}>{item.title}</Text>}
          {!!item.subtitle && <Text numberOfLines={1} style={styles.subtitle}>{item.subtitle}</Text>}
        </View>}
        {hasButton && <AppButton
            title={item.button_text || 'Lihat selengkapnya'}
            size="small"
            onPress={() => void openSlideAction(item.button_url)}
            style={[styles.cta, { backgroundColor: palette.primary }]}
            textStyle={{ color: palette.primaryForeground }}
          />}
      </View>
    );
  };

  const onMomentumScrollEnd = (event: { nativeEvent: { contentOffset: { x: number } } }) => {
    if (itemWidth <= 0) return;
    setActiveIndex(Math.min(items.length - 1, Math.max(0, Math.round(event.nativeEvent.contentOffset.x / itemWidth))));
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumScrollEnd}
        getItemLayout={(_, index) => ({ length: itemWidth, offset: itemWidth * index, index })}
      />
      {items.length > 1 && <View style={styles.pagination}>
        {items.map((slide, index) => <Pressable key={String(slide.id)} accessibilityRole="button" accessibilityLabel={`Banner ${index + 1}`} accessibilityState={{ selected: index === activeIndex }} onPress={() => { setActiveIndex(index); listRef.current?.scrollToIndex({ index, animated: true }); }} style={[styles.dot, { backgroundColor: index === activeIndex ? '#FFFFFF' : 'rgba(255,255,255,0.58)' }]} />)}
      </View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 8, marginBottom: 11, overflow: 'hidden', borderRadius: 8, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(120, 130, 150, 0.28)' },
  slide: { justifyContent: 'flex-end', overflow: 'hidden', borderRadius: 8 },
  bannerImage: { borderRadius: 8 },
  copy: { position: 'absolute', left: 10, bottom: 7, alignItems: 'flex-start' },
  title: { maxWidth: '100%', color: '#FFFFFF', fontSize: 12, lineHeight: 15, fontWeight: '900', textShadowColor: 'rgba(0,0,0,0.95)', textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } },
  subtitle: { maxWidth: '100%', marginTop: 1, color: '#FFFFFF', fontSize: 9, lineHeight: 12, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.95)', textShadowRadius: 5, textShadowOffset: { width: 0, height: 1 } },
  cta: { position: 'absolute', right: 8, bottom: 7, borderRadius: 7, minHeight: 30, paddingHorizontal: 9, paddingVertical: 5 },
  pagination: { position: 'absolute', right: 12, top: 11, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.26)' },
  dot: { width: 7, height: 7, borderRadius: 5 },
});
