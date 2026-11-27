//========================================================
//apps\mobile\src\features\marketplace\chat\ChatScreen.tsx
//========================================================
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { AppCard } from '@/components/ui/cards/AppCard';
import { AppButton } from '@/components/ui/buttons/AppButton';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/theme';
import { MarketplaceFeatureFrame } from '../MarketplaceFeatureFrame';
import { ChatUserAvatar } from './components/ChatUserAvatar';
import { fetchChatConversations, fetchChatMessages, markConversationRead, sendChatMessage } from './services/chat.service';
import type { ChatConversation, ChatMessage } from './types/chat.types';

export function ChatScreen() {
  const { token, user } = useAuth();
  const { palette, tokens } = useTheme();
  const params = useLocalSearchParams<{ conversationId?: string }>();
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(params.conversationId || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const messageListRef = useRef<any>(null);
  const activeConversation = conversations.find((item) => item.id === selectedId) ?? null;
  const currentUserId = String(user?.id ?? '');

  const loadConversations = useCallback(async () => {
    if (!token) { router.replace('/login'); return; }
    try {
      const result = await fetchChatConversations(token);
      setConversations(result.conversations);
      if (params.conversationId && result.conversations.some((item) => item.id === params.conversationId)) setSelectedId(params.conversationId);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Daftar chat gagal dimuat.'); }
    finally { setLoading(false); }
  }, [params.conversationId, token]);
  useEffect(() => { void loadConversations(); }, [loadConversations]);
  useEffect(() => {
    if (!token || !selectedId) { setMessages([]); return; }
    let active = true;
    const load = async () => {
      setMessagesLoading(true); setError('');
      try {
        const rows = await fetchChatMessages(token, selectedId);
        if (active) setMessages(rows);
        await markConversationRead(token, selectedId).catch(() => undefined);
        if (active) setConversations((current) => current.map((item) => item.id === selectedId ? { ...item, unread_count: 0 } : item));
      } catch (cause) { if (active) setError(cause instanceof Error ? cause.message : 'Pesan gagal dimuat.'); }
      finally { if (active) setMessagesLoading(false); }
    };
    void load();
    const interval = setInterval(() => { void fetchChatMessages(token, selectedId).then((rows) => { if (active) setMessages(rows); }).catch(() => undefined); }, 6000);
    return () => { active = false; clearInterval(interval); };
  }, [selectedId, token]);
  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => { void fetchChatConversations(token).then((result) => setConversations(result.conversations)).catch(() => undefined); }, 20000);
    return () => clearInterval(interval);
  }, [token]);
  useEffect(() => {
    if (!selectedId || messagesLoading) return;
    requestAnimationFrame(() => messageListRef.current?.scrollToEnd({ animated: true }));
  }, [messages, messagesLoading, selectedId]);

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return conversations.filter((item) => `${item.other_user_name ?? ''} ${item.context_title ?? ''} ${item.context_reference ?? ''} ${item.last_message?.content ?? ''}`.toLocaleLowerCase('id-ID').includes(query));
  }, [conversations, search]);
  const send = async () => {
    const content = text.trim();
    if (!token || !selectedId || !content || sending) return;
    setSending(true); setError('');
    try {
      const result = await sendChatMessage(token, selectedId, content);
      const message = 'message' in (result as any) ? (result as any).message as ChatMessage : result as ChatMessage;
      if (message?.id) setMessages((current) => [...current, message]);
      else setMessages(await fetchChatMessages(token, selectedId));
      setText(''); void loadConversations();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Pesan gagal dikirim.'); }
    finally { setSending(false); }
  };

  return (
    <MarketplaceFeatureFrame title="Pesan dengan Penjual" symbol={{ ios: 'bubble.left.and.bubble.right', android: 'chat_bubble_outline', web: 'chat_bubble_outline' } as any} showHeader={!selectedId} showFooter={!selectedId}>
      {!selectedId ? <View style={styles.listScreen}>
        <TextInput value={search} onChangeText={setSearch} placeholder="Cari percakapan" placeholderTextColor={tokens.textSoft} style={[styles.search, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.border, color: tokens.foreground }]} />
        {loading ? <View style={styles.center}><ActivityIndicator color={palette.primary} /><Text style={[styles.caption, { color: tokens.textSoft }]}>Memuat percakapan…</Text></View> : <ScrollView contentContainerStyle={styles.list}>
          {!!error && <Text style={[styles.error, { color: palette.danger }]}>{error}</Text>}
          {!filteredConversations.length ? <AppCard padding={18} radius={5} style={styles.empty}><SymbolView name={{ ios: 'bubble.left', android: 'chat_bubble_outline', web: 'chat_bubble_outline' }} size={24} tintColor={tokens.textSoft} /><Text style={[styles.name, { color: tokens.foreground }]}>{conversations.length ? 'Percakapan tidak ditemukan' : 'Belum ada percakapan'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>Mulai chat dari halaman detail produk.</Text></AppCard> : filteredConversations.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" onPress={() => { setSelectedId(item.id); setError(''); }}>
              <AppCard padding={11} radius={5} style={styles.conversation}>
                <ChatUserAvatar name={item.other_user_name || 'Pengguna'} uri={item.other_user_avatar_url} size={40} />
                <View style={styles.conversationCopy}>
                  <View style={styles.conversationMeta}><Text numberOfLines={1} style={[styles.name, { color: tokens.foreground }]}>{item.other_user_name || 'Pengguna'}</Text><Text style={[styles.caption, { color: tokens.textSoft }]}>{formatDate(item.last_message?.created_at)}</Text></View>
                  {!!item.store_name && <Text numberOfLines={1} style={[styles.storeName, { color: palette.primary }]}>{item.store_name}</Text>}
                  <Text numberOfLines={1} style={[styles.caption, { color: tokens.textSoft }]}>{item.type === 'rfq_negotiation' ? `Negosiasi RFQ · ${item.context_reference || item.context_title || ''}` : item.last_message?.content || 'Mulai percakapan'}</Text>
                </View>
                {Number(item.unread_count) > 0 && <View style={[styles.unread, { backgroundColor: palette.primary }]}><Text style={styles.unreadText}>{Number(item.unread_count) > 99 ? '99+' : item.unread_count}</Text></View>}
              </AppCard>
            </Pressable>
          ))}
        </ScrollView>}
      </View> : <KeyboardAvoidingView style={styles.thread} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'android' ? 28 : 0}>
        <View style={[styles.threadHeader, { borderBottomColor: tokens.border }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Kembali ke daftar percakapan" onPress={() => { setSelectedId(null); setError(''); }} style={styles.back}><SymbolView name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }} size={18} tintColor={palette.primary} /></Pressable>
          <ChatUserAvatar name={activeConversation?.other_user_name || 'Pengguna'} uri={activeConversation?.other_user_avatar_url} size={34} />
          <View style={styles.conversationCopy}>
            <Text numberOfLines={activeConversation?.store_name ? 2 : 1} style={[styles.threadIdentityText, { color: tokens.foreground }]}>
              {activeConversation?.other_user_name || 'Percakapan'}
              {!!activeConversation?.store_name && <Text style={[styles.threadIdentityStore, { color: palette.primary }]}>{'\n'}{activeConversation.store_name}</Text>}
            </Text>
            {activeConversation?.type === 'rfq_negotiation' && <Text numberOfLines={1} style={[styles.caption, styles.threadIdentityMeta, { color: tokens.textSoft }]}>{`Negosiasi RFQ · ${activeConversation.context_reference || activeConversation.context_title || ''}`}</Text>}
          </View>
        </View>
        {messagesLoading ? <View style={styles.center}><ActivityIndicator color={palette.primary} /></View> : <ScrollView ref={messageListRef} style={styles.messageScroll} contentContainerStyle={styles.messageList} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}>
          {!messages.length && <Text style={[styles.caption, { color: tokens.textSoft, textAlign: 'center', marginTop: 20 }]}>Mulai percakapan dengan mengirim pesan.</Text>}
          {messages.map((message) => { const mine = String(message.sender_id) === currentUserId; return <View key={message.id} style={[styles.bubbleRow, mine && styles.mineRow]}><View style={[styles.bubble, { backgroundColor: mine ? palette.primary : tokens.card, borderColor: mine ? palette.primary : tokens.border }]}><Text style={[styles.messageText, { color: mine ? palette.primaryForeground : tokens.foreground }]}>{message.content}</Text><Text style={[styles.time, { color: mine ? palette.primaryForeground : tokens.textSoft }]}>{formatTime(message.created_at)}</Text></View></View>; })}
        </ScrollView>}
        {!!error && <Text style={[styles.error, { color: palette.danger, paddingHorizontal: 10 }]}>{error}</Text>}
        <View style={[styles.composer, { backgroundColor: tokens.card, borderTopColor: tokens.border }]}>
          <TextInput value={text} onChangeText={setText} placeholder="Tulis pesan…" placeholderTextColor={tokens.textSoft} multiline blurOnSubmit={false} style={[styles.input, { backgroundColor: tokens.surfaceSoft, borderColor: tokens.border, color: tokens.foreground }]} />
          <AppButton accessibilityLabel="Kirim pesan" onPress={() => void send()} disabled={!text.trim() || sending} loading={sending} style={styles.sendButton}><SymbolView name={{ ios: 'arrow.up', android: 'send', web: 'send' }} size={17} tintColor={palette.primaryForeground} /></AppButton>
        </View>
      </KeyboardAvoidingView>}
    </MarketplaceFeatureFrame>
  );
}

function formatDate(value?: string) { if (!value) return ''; const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }); }
function formatTime(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }); }
const styles = StyleSheet.create({
  listScreen: { flex: 1, padding: 11 }, search: { height: 40, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 12 }, list: { gap: 7, paddingTop: 9, paddingBottom: 14 },
  center: { flex: 1, minHeight: 130, alignItems: 'center', justifyContent: 'center', gap: 8 }, caption: { fontSize: 10, lineHeight: 15 }, empty: { alignItems: 'center', gap: 5, marginTop: 15 },
  conversation: { flexDirection: 'row', alignItems: 'center', gap: 9 }, conversationCopy: { flex: 1, minWidth: 0, gap: 2 }, conversationMeta: { flexDirection: 'row', justifyContent: 'space-between', gap: 7 }, name: { flex: 1, minWidth: 0, fontSize: 12, fontWeight: '700' }, storeName: { fontSize: 10, lineHeight: 13, fontWeight: '600' }, unread: { minWidth: 19, height: 19, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }, unreadText: { color: '#fff', fontSize: 9, fontWeight: '800' },
  thread: { flex: 1, minHeight: 0 }, threadHeader: { minHeight: 53, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: StyleSheet.hairlineWidth, paddingHorizontal: 9 }, threadIdentityText: { fontSize: 12, lineHeight: 15, fontWeight: '700', includeFontPadding: false }, threadIdentityStore: { fontSize: 10, lineHeight: 13, fontWeight: '600', includeFontPadding: false }, threadIdentityMeta: { lineHeight: 11, includeFontPadding: false }, back: { width: 30, height: 40, alignItems: 'center', justifyContent: 'center' }, messageScroll: { flex: 1 }, messageList: { padding: 12, gap: 8, flexGrow: 1 }, bubbleRow: { alignItems: 'flex-start' }, mineRow: { alignItems: 'flex-end' }, bubble: { maxWidth: '84%', borderWidth: StyleSheet.hairlineWidth, borderRadius: 13, paddingHorizontal: 10, paddingVertical: 7 }, messageText: { fontSize: 12, lineHeight: 17 }, time: { alignSelf: 'flex-end', fontSize: 8, marginTop: 4 },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 7, borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: 9, paddingVertical: 8 }, input: { flex: 1, maxHeight: 88, minHeight: 40, borderWidth: 1, borderRadius: 12, paddingHorizontal: 11, paddingTop: 9, paddingBottom: 8, fontSize: 12, textAlignVertical: 'center' }, sendButton: { width: 40, height: 40, minWidth: 40, minHeight: 40, paddingHorizontal: 0, paddingVertical: 0, alignItems: 'center' }, error: { fontSize: 10, marginTop: 5 },
});
