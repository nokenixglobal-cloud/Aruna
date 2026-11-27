//==========================================================================
//apps\mobile\src\features\marketplace\notifications\NotificationsScreen.tsx
//==========================================================================
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { MarketplaceFeatureFrame } from '../MarketplaceFeatureFrame';
import { fetchNotifications, markNotificationRead, markNotificationsRead } from './services/notifications.service';
import type { MarketplaceNotification } from './types/notification.types';

const typeLabel: Record<string, string> = { transaksi: 'Transaksi', chat: 'Pesan & Chat', promo: 'Promo & Informasi', system: 'Sistem & Keamanan' };

export function NotificationsScreen() {
  const { token } = useAuth();
  const { palette, tokens } = useTheme();
  const [items, setItems] = useState<MarketplaceNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const refresh = useCallback(async (pull = false) => {
    if (!token) { router.replace('/login'); return; }
    pull ? setRefreshing(true) : setLoading(true); setError('');
    try { setItems(await fetchNotifications(token)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Notifikasi gagal dimuat.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, [token]);
  useEffect(() => { void refresh(); }, [refresh]);
  const markRead = async (item: MarketplaceNotification) => {
    if (!token || item.is_read) return;
    try { await markNotificationRead(token, item.id); setItems((current) => current.map((row) => row.id === item.id ? { ...row, is_read: true } : row)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Notifikasi gagal diperbarui.'); }
  };
  const markAllRead = async () => {
    if (!token) return;
    const unread = items.filter((item) => !item.is_read).map((item) => item.id);
    if (!unread.length) return;
    try { await markNotificationsRead(token, unread); setItems((current) => current.map((item) => ({ ...item, is_read: true }))); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Notifikasi gagal diperbarui.'); }
  };
  const openItem = async (item: MarketplaceNotification) => {
    await markRead(item);
    const path = String(item.url || '');
    if (!path.startsWith('/') || path.startsWith('//')) return;
    const mobilePath = path.replace(/^\/buyer\/cart/, '/(buyer)/cart').replace(/^\/buyer\/chat/, '/(buyer)/chat').replace(/^\/buyer\/checkout/, '/(buyer)/checkout');
    router.push(mobilePath as any);
  };
  return (
    <MarketplaceFeatureFrame title="Notifikasi" symbol={{ ios: 'bell', android: 'notifications_none', web: 'notifications_none' } as any}>
      <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh(true)} tintColor={palette.primary} />}>
        <View style={styles.headingRow}><View><Text style={[styles.heading, { color: tokens.foreground }]}>Pemberitahuan</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{items.filter((item) => !item.is_read).length} belum dibaca</Text></View>{items.some((item) => !item.is_read) && <Pressable accessibilityRole="button" onPress={() => void markAllRead()}><Text style={[styles.markAll, { color: palette.primary }]}>Tandai dibaca</Text></Pressable>}</View>
        {!!error && <AppCard padding={11} radius={5}><Text style={[styles.error, { color: palette.danger }]}>{error}</Text><Text onPress={() => void refresh()} style={[styles.markAll, { color: palette.primary, marginTop: 5 }]}>Coba lagi</Text></AppCard>}
        {loading ? <View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat notifikasi…</Text></View> : !items.length ? <AppCard padding={22} radius={5} style={styles.empty}><SymbolView name={{ ios: 'bell.slash', android: 'notifications_off', web: 'notifications_off' }} size={26} tintColor={tokens.textSoft} /><Text style={[styles.emptyTitle, { color: tokens.foreground }]}>Belum ada notifikasi</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Aktivitas akun dan transaksi akan muncul di sini.</Text></AppCard> : items.map((item) => (
          <Pressable key={item.id} accessibilityRole="button" onPress={() => void openItem(item)}>
            <AppCard padding={12} radius={5} style={[styles.notification, !item.is_read && { borderColor: palette.primary }]}>
              <View style={[styles.notificationIcon, { backgroundColor: item.is_read ? tokens.surfaceSoft : tokens.primarySoft }]}><SymbolView name={item.is_read ? { ios: 'checkmark', android: 'check', web: 'check' } : { ios: 'bell.badge', android: 'notifications_active', web: 'notifications_active' }} size={17} tintColor={item.is_read ? tokens.textSoft : palette.primary} /></View>
              <View style={styles.copy}><View style={styles.meta}><Text numberOfLines={1} style={[styles.itemTitle, { color: tokens.foreground }]}>{item.title}</Text><Text style={[styles.date, { color: tokens.textSoft }]}>{formatDate(item.created_at)}</Text></View>{item.type && <Text style={[styles.type, { color: palette.primary }]}>{typeLabel[item.type.toLowerCase()] || item.type}</Text>}<Text style={[styles.message, { color: tokens.textSoft }]}>{item.message}</Text></View>
              {!item.is_read && <View style={[styles.unreadDot, { backgroundColor: palette.primary }]} />}
            </AppCard>
          </Pressable>
        ))}
      </ScrollView>
    </MarketplaceFeatureFrame>
  );
}

function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
const styles = StyleSheet.create({
  content: { padding: 12, paddingBottom: 18, gap: 9 }, headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }, heading: { fontSize: 15, fontWeight: '800' }, caption: { fontSize: 10, lineHeight: 15, marginTop: 2 }, markAll: { fontSize: 10, fontWeight: '700' },
  notification: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 }, notificationIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, copy: { flex: 1, minWidth: 0 }, meta: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 7 }, itemTitle: { flex: 1, fontSize: 12, fontWeight: '700' }, date: { fontSize: 9 }, type: { fontSize: 9, fontWeight: '700', marginTop: 4 }, message: { fontSize: 10, lineHeight: 15, marginTop: 5 }, unreadDot: { width: 7, height: 7, borderRadius: 4, marginTop: 4 },
  center: { minHeight: 180, alignItems: 'center', justifyContent: 'center', gap: 8 }, empty: { alignItems: 'center', gap: 5, marginTop: 16 }, emptyTitle: { fontSize: 13, fontWeight: '800', marginTop: 4 }, error: { fontSize: 11 },
});
