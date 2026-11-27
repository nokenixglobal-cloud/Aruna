//====================================================
//apps\web\shared\marketplace\chat\types\chat.types.ts
//====================================================

export type ChatMessage = {
  id: string;
  sender_id: string;
  sender_name?: string | null;
  content: string;
  message_type?: string | null;
  created_at: string;
  is_read?: boolean;
};

export type ChatProductContext = {
  caption?: string;
  product_id: string;
  product_source: "PRODUCT" | "ASSEMBLED";
  name: string;
  image_url?: string | null;
  price?: number | null;
  has_variants?: boolean;
  href: string;
};

export type ChatRFQOfferContext = {
  kind: "rfq_offer";
  caption?: string;
  rfq: { id: string; title: string; reference?: string; owner_name?: string };
  offer: {
    id: string;
    bidder_name: string;
    bidder_type?: string;
    total: number;
    ppn_rate: number;
    ppn_amount: number;
    grand_total: number;
    duration_days: number;
    valid_until?: string | null;
    submitted_at?: string | null;
  };
  items: Array<{ number: number; name: string; quantity: number; unit?: string; unit_price: number; total: number }>;
};

export type ChatConversation = {
  id: string;
  type?: string;
  buyer_id: string;
  seller_id: string;
  rfq_id?: string | null;
  rfq_offer_id?: string | null;
  context_title?: string | null;
  context_reference?: string | null;
  other_user_name?: string | null;
  last_message?: { content?: string; created_at?: string } | null;
  unread_count?: number;
};

export type ChatPalette = {
  primary: string;
  secondary: string;
  accent?: string;
};
