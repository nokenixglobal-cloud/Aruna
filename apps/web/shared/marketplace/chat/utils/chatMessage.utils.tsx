//============================================================
//apps\web\shared\marketplace\chat\utils\chatMessage.utils.tsx
//============================================================

import type { ReactNode } from "react";
import type { ChatProductContext, ChatRFQOfferContext } from "../types/chat.types";

export function parseProductMessage(content: string): ChatProductContext | null {
  try {
    const value = JSON.parse(content);
    if (
      value?.kind !== "product" ||
      !value?.product_id ||
      typeof value?.name !== "string" ||
      typeof value?.href !== "string" ||
      !value.href.startsWith("/products/")
    ) return null;
    return value as ChatProductContext;
  } catch {
    return null;
  }
}

export function parseRFQOfferMessage(content: string): ChatRFQOfferContext | null {
  try {
    const value = JSON.parse(content);
    if (
      value?.kind !== "rfq_offer" ||
      typeof value?.rfq?.title !== "string" ||
      typeof value?.offer?.bidder_name !== "string" ||
      !Array.isArray(value?.items)
    ) return null;
    return value as ChatRFQOfferContext;
  } catch {
    return null;
  }
}

export function renderChatMessage(content: string): ReactNode[] {
  return content.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!/^https?:\/\//i.test(part)) return part;
    return (
      <a key={`${part}-${index}`} href={part} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2 hover:opacity-80">
        {part}
      </a>
    );
  });
}
