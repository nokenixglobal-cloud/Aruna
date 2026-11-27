//==================================================================
//apps\mobile\src\features\marketplace\chat\services\chat.service.ts
//==================================================================
import { apiRequest } from '@/lib/api';
import type { ChatConversation, ChatMessage } from '../types/chat.types';

export async function fetchChatConversations(token: string) {
  const data = await apiRequest<{ conversations?: ChatConversation[]; user_id?: string }>('/chat/conversations', token);
  return { conversations: Array.isArray(data?.conversations) ? data.conversations : [], userId: String(data?.user_id ?? '') };
}
export async function fetchChatMessages(token: string, id: string) {
  const data = await apiRequest<ChatMessage[] | { messages?: ChatMessage[] }>(`/chat/${encodeURIComponent(id)}`, token);
  return Array.isArray(data) ? data : Array.isArray(data?.messages) ? data.messages : [];
}
export async function fetchChatUnreadCount(token: string) {
  const data = await apiRequest<{ count?: number }>('/chat/unread-count', token);
  return Number(data?.count ?? 0);
}
export const markConversationRead = (token: string, id: string) => apiRequest(`/chat/${encodeURIComponent(id)}/read`, token, { method: 'POST' });
export const sendChatMessage = (token: string, conversationId: string, content: string) => apiRequest<{ message?: ChatMessage } | ChatMessage>('/chat/send', token, { method: 'POST', body: JSON.stringify({ conversationId, content }) });
export const startProductConversation = (token: string, productId: string, productSource: 'PRODUCT' | 'ASSEMBLED' = 'PRODUCT') => apiRequest<{ conversation?: ChatConversation } | ChatConversation>('/chat/conversations', token, { method: 'POST', body: JSON.stringify({ product_id: productId, product_source: productSource }) });
export const editChatMessage = (token: string, conversationId: string, messageId: string, content: string) => apiRequest(`/chat/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}`, token, { method: 'PATCH', body: JSON.stringify({ content }) });
export const deleteChatMessage = (token: string, conversationId: string, messageId: string) => apiRequest(`/chat/${encodeURIComponent(conversationId)}/messages/${encodeURIComponent(messageId)}`, token, { method: 'DELETE' });
