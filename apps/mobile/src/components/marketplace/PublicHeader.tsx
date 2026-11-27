//=======================================================
//apps\mobile\src\components\marketplace\PublicHeader.tsx
//=======================================================

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { fetchSystemLogo } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { fetchPendingCartCount } from '@/features/marketplace/cart/services/cart.service';
import { fetchUnreadNotificationCount } from '@/features/marketplace/notifications/services/notifications.service';
import { useTheme } from '@/theme';

type PublicHeaderProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  isLoggedIn: boolean;
  onCartPress: () => void;
  onNotificationPress: () => void;
};

function HeaderAction({ label, onPress, color, count, children }: { label: string; onPress: () => void; color: string; count?: number; children: ReactNode }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      {children}
      {!!count && <View style={[styles.badge, { backgroundColor: color }]}><Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text></View>}
      <View style={[styles.actionAccent, { backgroundColor: color }]} />
    </Pressable>
  );
}

export function PublicHeader({ searchValue, onSearchChange, isLoggedIn, onCartPress, onNotificationPress }: PublicHeaderProps) {
  const { palette, tokens } = useTheme();
  const { token } = useAuth();
  const colors = { background: tokens.card, text: tokens.foreground, muted: tokens.textSoft, border: tokens.border, search: tokens.surfaceSoft, accent: palette.primary };
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [counts, setCounts] = useState({ cart: 0, notifications: 0 });

  useEffect(() => {
    let active = true;
    fetchSystemLogo().then((url) => {
      if (active) setLogoUrl(url);
    }).catch(() => {
      if (active) setLogoUrl(null);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !token) { setCounts({ cart: 0, notifications: 0 }); return; }
    let active = true;
    const refreshCounts = async () => {
      const [cart, notifications] = await Promise.allSettled([fetchPendingCartCount(token), fetchUnreadNotificationCount(token)]);
      if (!active) return;
      setCounts({ cart: cart.status === 'fulfilled' ? cart.value : 0, notifications: notifications.status === 'fulfilled' ? notifications.value : 0 });
    };
    void refreshCounts();
    const interval = setInterval(() => void refreshCounts(), 20000);
    return () => { active = false; clearInterval(interval); };
  }, [isLoggedIn, token]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={styles.row}>
        <View style={styles.brand} accessibilityLabel="Logo system">
          {logoUrl ? <Image source={{ uri: logoUrl }} style={styles.brandLogo} resizeMode="contain" accessibilityLabel="Logo system" /> : null}
        </View>

        <View style={[styles.searchBox, { backgroundColor: colors.search, borderColor: colors.border }]}>
          <View style={[styles.searchIcon, { borderColor: colors.muted }]}><View style={[styles.searchHandle, { backgroundColor: colors.muted }]} /></View>
          <TextInput
            accessibilityLabel="Cari produk"
            value={searchValue}
            onChangeText={onSearchChange}
            placeholder="Cari produk"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchValue.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Hapus pencarian" onPress={() => onSearchChange('')} hitSlop={8}><Text style={[styles.clearSearch, { color: colors.muted }]}>×</Text></Pressable>}
        </View>

        <HeaderAction label="Keranjang" onPress={onCartPress} color={colors.accent} count={counts.cart}>
          <SymbolView name={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} size={21} tintColor={colors.text} />
        </HeaderAction>
        {isLoggedIn && <HeaderAction label="Notifikasi" onPress={onNotificationPress} color={colors.accent} count={counts.notifications}>
          <SymbolView name={{ ios: 'bell', android: 'notifications_none', web: 'notifications_none' }} size={19} tintColor={colors.text} />
        </HeaderAction>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 9, paddingTop: 7, paddingBottom: 7, borderBottomWidth: StyleSheet.hairlineWidth },
  row: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 7 },
  brand: { width: 30, height: 30, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  brandLogo: { width: 28, height: 28 },
  searchBox: { flex: 1, minWidth: 0, height: 36, borderRadius: 10, borderWidth: 1, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 7 },
  searchIcon: { width: 13, height: 13, borderWidth: 1.6, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  searchHandle: { width: 5, height: 1.5, position: 'absolute', right: -4, bottom: -2, transform: [{ rotate: '45deg' }] },
  searchInput: { flex: 1, minWidth: 0, height: '100%', paddingVertical: 0, fontSize: 12 },
  clearSearch: { fontSize: 20, lineHeight: 23 },
  action: { position: 'relative', width: 34, height: 36, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', zIndex: 1, top: 0, right: -1, minWidth: 15, height: 15, borderRadius: 8, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#FFFFFF', fontSize: 8, lineHeight: 10, fontWeight: '800' },
  actionAccent: { position: 'absolute', bottom: 2, width: 4, height: 4, borderRadius: 2 },
  pressed: { opacity: 0.65 },
});
