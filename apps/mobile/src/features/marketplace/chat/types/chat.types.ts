//=============================================================
//apps\mobile\src\features\marketplace\chat\types\chat.types.ts
//=============================================================
export type ChatMessage = { id: string; sender_id: string; sender_name?: string | null; content: string; message_type?: string | null; created_at: string; is_read?: boolean };
export type ChatConversation = {
  id: string; type?: string; buyer_id: string; seller_id: string; rfq_id?: string | null; rfq_offer_id?: string | null;
  context_title?: string | null; context_reference?: string | null; other_user_name?: string | null;
  other_user_avatar_url?: string | null; store_name?: string | null;
  last_message?: { content?: string; created_at?: string } | null; unread_count?: number;
};
