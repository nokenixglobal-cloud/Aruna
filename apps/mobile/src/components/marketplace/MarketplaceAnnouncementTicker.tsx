//========================================================================
//apps\mobile\src\components\marketplace\MarketplaceAnnouncementTicker.tsx
//========================================================================

import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { fetchMarketplaceAnnouncements, type MarketplaceAnnouncement } from '@/lib/api';
import { useTheme } from '@/theme';

export function MarketplaceAnnouncementTicker() {
  const { palette, tokens } = useTheme();
  const [announcements, setAnnouncements] = useState<MarketplaceAnnouncement[]>([]);
  const [messageWidth, setMessageWidth] = useState(0);
  const [cycleWidth, setCycleWidth] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const offset = useRef(new Animated.Value(0)).current;
  const message = useMemo(() => announcements.map((item) => item.message).join('     •     '), [announcements]);
  const copies = messageWidth > 0 && viewportWidth > 0
    ? Math.max(2, Math.ceil((viewportWidth + 28) / (messageWidth + 28)))
    : 2;
  const cycleMessage = useMemo(() => Array.from({ length: copies }, () => message).join('     •     '), [copies, message]);

  useEffect(() => {
    let active = true;
    fetchMarketplaceAnnouncements().then((rows) => {
      if (active) setAnnouncements(rows);
    }).catch(() => {
      if (active) setAnnouncements([]);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!message || !cycleWidth || !viewportWidth) return;
    offset.setValue(0);
    const animation = Animated.loop(Animated.timing(offset, {
      toValue: -(cycleWidth + 28),
      duration: Math.max(9000, (cycleWidth + 28) * 30),
      easing: Easing.linear,
      useNativeDriver: true,
    }));
    animation.start();
    return () => animation.stop();
  }, [cycleWidth, message, offset, viewportWidth]);

  if (!message) return null;

  return (
    <View
      accessibilityLabel={`Pengumuman marketplace: ${message}`}
      style={[styles.container, { backgroundColor: tokens.primarySoft }]}
      onLayout={(event) => setViewportWidth(event.nativeEvent.layout.width)}
    >
      <Text numberOfLines={1} onLayout={(event) => setMessageWidth(event.nativeEvent.layout.width)} style={[styles.message, styles.measure, { color: palette.primary }]}>{message}</Text>
      <Animated.View style={[styles.track, { transform: [{ translateX: offset }] }]}>
        <View onLayout={(event) => setCycleWidth(event.nativeEvent.layout.width)}>
          <Text numberOfLines={1} style={[styles.message, { color: palette.primary }]}>{cycleMessage}</Text>
        </View>
        <View style={styles.clone}>
          <Text numberOfLines={1} style={[styles.message, { color: palette.primary }]}>{cycleMessage}</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: 23, justifyContent: 'center', overflow: 'hidden' },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  message: { flexShrink: 0, fontSize: 10, lineHeight: 14, fontWeight: '700' },
  measure: { position: 'absolute', left: -10000, opacity: 0 },
  clone: { marginLeft: 28 },
});
