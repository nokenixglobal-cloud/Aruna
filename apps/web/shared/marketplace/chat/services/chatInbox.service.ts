//==============================================================
//apps\web\shared\marketplace\chat\services\chatInbox.service.ts
//==============================================================

import type { ChatConversation, ChatMessage } from "../types/chat.types";

async function readPayload(response: Response) {
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || `Permintaan chat gagal (HTTP ${response.status}).`);
  }
  return payload;
}

export async function fetchChatConversations() {
  const response = await fetch("/api/chat/conversations", {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await readPayload(response);
  return {
    conversations: (Array.isArray(payload?.conversations) ? payload.conversations : []) as ChatConversation[],
    userId: String(payload?.user_id ?? ""),
  };
}

export async function fetchChatMessages(conversationId: string): Promise<ChatMessage[]> {
  const response = await fetch(`/api/chat/${conversationId}`, {
    credentials: "include",
    cache: "no-store",
  });
  const payload = await readPayload(response);
  const messages = Array.isArray(payload) ? payload : payload?.messages;
  return Array.isArray(messages) ? messages : [];
}

export async function postChatMessage(conversationId: string, content: string): Promise<ChatMessage> {
  const response = await fetch("/api/chat/send", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, content }),
  });
  const payload = await readPayload(response);
  return (payload?.message ?? payload) as ChatMessage;
}

export async function editChatMessage(conversationId: string, messageId: string, content: string): Promise<ChatMessage> {
  const response = await fetch(`/api/chat/${conversationId}/messages/${messageId}`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  const payload = await readPayload(response);
  return (payload?.message ?? payload) as ChatMessage;
}

export async function deleteChatMessage(conversationId: string, messageId: string): Promise<void> {
  const response = await fetch(`/api/chat/${conversationId}/messages/${messageId}`, {
    method: "DELETE",
    credentials: "include",
  });
  await readPayload(response);
}
