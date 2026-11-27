//======================================================
//apps\web\shared\marketplace\chat\hooks\useChatInbox.ts
//======================================================

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChatConversation, ChatMessage } from "../types/chat.types";
import { deleteChatMessage, editChatMessage, fetchChatConversations, fetchChatMessages, postChatMessage } from "../services/chatInbox.service";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function useChatInbox() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [loadError, setLoadError] = useState("");
  const [conversationsLoading, setConversationsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [conversationDrawerOpen, setConversationDrawerOpen] = useState(false);

  const activeConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === conversationId) ?? null,
    [conversations, conversationId],
  );

  useEffect(() => {
    let active = true;
    void fetchChatConversations()
      .then(({ conversations: rows, userId }) => {
        if (!active) return;
        const requestedId = new URLSearchParams(window.location.search).get("conversationId");
        const selected = rows.find((conversation) => conversation.id === requestedId) ?? rows[0] ?? null;
        setConversations(rows);
        setCurrentUserId(userId);
        setConversationId(selected?.id ?? null);
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Gagal mengambil daftar percakapan.");
      })
      .finally(() => {
        if (active) setConversationsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!conversationId) {
      setMessages([]);
      setMessagesLoading(false);
      return () => { active = false; };
    }

    if (!UUID_PATTERN.test(conversationId)) {
      setMessages([]);
      setLoadError("ID percakapan tidak valid.");
      setMessagesLoading(false);
      return () => { active = false; };
    }

    setMessages([]);
    setLoadError("");
    setMessagesLoading(true);
    void fetchChatMessages(conversationId)
      .then((rows) => {
        if (!active) return;
        setMessages(rows);
        window.dispatchEvent(new Event("chat:updated"));
      })
      .catch((error) => {
        if (!active) return;
        setMessages([]);
        setLoadError(error instanceof Error ? error.message : "Gagal mengambil percakapan.");
      })
      .finally(() => {
        if (active) setMessagesLoading(false);
      });
    return () => { active = false; };
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) return;
    const timer = window.setInterval(() => {
      void fetchChatMessages(conversationId)
        .then((rows) => {
          setMessages((current) => {
            const unchanged = current.length === rows.length && current.every((message, index) =>
              message.id === rows[index]?.id &&
              message.content === rows[index]?.content &&
              message.is_read === rows[index]?.is_read,
            );
            return unchanged ? current : rows;
          });
        })
        .catch(() => undefined);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [conversationId]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void fetchChatConversations()
        .then(({ conversations: rows }) => setConversations(rows))
        .catch(() => undefined);
    }, 20000);
    return () => window.clearInterval(timer);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setConversationId(id);
    setLoadError("");
    setConversations((current) => current.map((conversation) =>
      conversation.id === id ? { ...conversation, unread_count: 0 } : conversation,
    ));
    setConversationDrawerOpen(false);
  }, []);

  const sendMessage = useCallback(async () => {
    const content = text.trim();
    if (!content || !conversationId || sending) return;
    setSending(true);
    try {
      const message = await postChatMessage(conversationId, content);
      setMessages((current) => [...current, message]);
      setText("");
      window.dispatchEvent(new Event("chat:updated"));
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Pesan gagal dikirim.");
    } finally {
      setSending(false);
    }
  }, [conversationId, sending, text]);

  const editMessage = useCallback(async (messageId: string, content: string) => {
    if (!conversationId) return;
    const updated = await editChatMessage(conversationId, messageId, content);
    setMessages((current) => current.map((message) => message.id === messageId ? updated : message));
    window.dispatchEvent(new Event("chat:updated"));
  }, [conversationId]);

  const deleteMessage = useCallback(async (messageId: string) => {
    if (!conversationId) return;
    await deleteChatMessage(conversationId, messageId);
    setMessages((current) => current.filter((message) => message.id !== messageId));
    window.dispatchEvent(new Event("chat:updated"));
  }, [conversationId]);

  return {
    conversations,
    conversationId,
    activeConversation,
    currentUserId,
    messages,
    text,
    setText,
    search,
    setSearch,
    loadError,
    conversationsLoading,
    messagesLoading,
    sending,
    conversationDrawerOpen,
    setConversationDrawerOpen,
    selectConversation,
    sendMessage,
    editMessage,
    deleteMessage,
  };
}
