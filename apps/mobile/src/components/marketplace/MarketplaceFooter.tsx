//============================================================
//apps\mobile\src\components\marketplace\MarketplaceFooter.tsx
//============================================================

import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { AuthUser } from '@/lib/api';
import { UserMenuPublic } from '@/components/marketplace/UserMenuPublic';
import { useAuth } from '@/contexts/auth-context';
import { fetchChatUnreadCount } from '@/features/marketplace/chat/services/chat.service';
import { useTheme } from '@/theme';

type MarketplaceFooterProps = {
  area?: 'marketplace' | 'dashboard';
  isLoggedIn: boolean;
  user?: AuthUser | null;
  onRefreshUser: () => void;
  onHomePress: () => void;
  onLoginPress: () => void;
  onDashboardPress: () => void;
  onSystemDashboardPress: () => void;
  onChatPress?: () => void;
  onOpenStore: () => void;
  onSignOut: () => void;
};

export function MarketplaceFooter({
  area = 'marketplace', isLoggedIn, user, onRefreshUser, onHomePress, onLoginPress, onDashboardPress, onSystemDashboardPress, onChatPress, onOpenStore, onSignOut,
}: MarketplaceFooterProps) {
  const { palette, tokens } = useTheme();
  const { token } = useAuth();
  const [chatUnread, setChatUnread] = useState(0);
  const colors = { background: tokens.card, border: tokens.border, active: palette.primary, inactive: tokens.textSoft };
  useEffect(() => {
    if (!isLoggedIn || !token) { setChatUnread(0); return; }
    let active = true;
    const refresh = async () => { const count = await fetchChatUnreadCount(token).catch(() => 0); if (active) setChatUnread(count); };
    void refresh();
    const interval = setInterval(() => void refresh(), 20000);
    return () => { active = false; clearInterval(interval); };
  }, [isLoggedIn, token]);
  const openProtectedMenu = (label: string) => {
    if (!isLoggedIn) {
      onLoginPress();
      return;
    }
    Alert.alert(label, `Menu ${label.toLowerCase()} akan tersedia di tahap berikutnya.`);
  };
  const tabs: Array<{ label: string; symbol: SymbolViewProps['name']; active: boolean; onPress: () => void; count?: number }> = [
    { label: 'Beranda', symbol: { ios: 'house.fill', android: 'home_filled', web: 'home_filled' }, active: true, onPress: onHomePress },
    { label: 'Favorit', symbol: { ios: 'heart', android: 'favorite_border', web: 'favorite_border' }, active: false, onPress: () => openProtectedMenu('Favorit') },
    { label: 'Pesanan', symbol: { ios: 'receipt', android: 'receipt_long', web: 'receipt_long' }, active: false, onPress: () => openProtectedMenu('Pesanan') },
  ];
  if (area === 'dashboard' || (area === 'marketplace' && isLoggedIn)) {
    tabs.push({ label: 'Chat', symbol: { ios: 'bubble.left.and.bubble.right', android: 'chat_bubble_outline', web: 'chat_bubble_outline' }, active: false, count: chatUnread, onPress: onChatPress ?? (() => openProtectedMenu('Chat')) });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
      {tabs.map((tab) => {
        const color = tab.active ? colors.active : colors.inactive;
        return (
          <Pressable key={tab.label} accessibilityRole="button" accessibilityLabel={tab.label} onPress={tab.onPress} style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
            <View style={[styles.iconWell, tab.active && { backgroundColor: tokens.primarySoft }]}>
              <SymbolView name={tab.symbol} size={21} tintColor={color} type="hierarchical" />
              {!!tab.count && <View style={[styles.badge, { backgroundColor: palette.danger }]}><Text style={styles.badgeText}>{tab.count > 99 ? '99+' : tab.count}</Text></View>}
            </View>
          </Pressable>
        );
      })}
      <UserMenuPublic
        isLoggedIn={isLoggedIn}
        area={area}
        user={user}
        onRefreshUser={onRefreshUser}
        onLoginPress={onLoginPress}
        onHomePress={onHomePress}
        onDashboardPress={onDashboardPress}
        onSystemDashboardPress={onSystemDashboardPress}
        onOpenStore={onOpenStore}
        onSignOut={onSignOut}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8, paddingTop: 2, paddingBottom: 2 },
  tab: { flex: 1, minWidth: 0, height: 42, alignItems: 'center', justifyContent: 'center' },
  iconWell: { width: 42, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  badge: { position: 'absolute', top: -2, right: 1, minWidth: 15, height: 15, borderRadius: 8, borderWidth: 1.5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: '#FFFFFF', fontSize: 8, lineHeight: 10, fontWeight: '800' },
  pressed: { opacity: 0.64 },
});
