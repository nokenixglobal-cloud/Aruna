import type { IncomingOffersInboxItem, IncomingOffersInboxSummary } from "../types/incoming-offers-inbox.types";

export function filterIncomingOffersInbox(items: IncomingOffersInboxItem[], query: string) {
  const normalized = query.trim().toLocaleLowerCase("id-ID");
  return items
    .filter((item) => !normalized || [item.code, item.title, item.description, item.city, item.type]
      .some((value) => value.toLocaleLowerCase("id-ID").includes(normalized)))
    .sort((a, b) => b.offers - a.offers || a.title.localeCompare(b.title, "id-ID"));
}

export function summarizeIncomingOffers(items: IncomingOffersInboxItem[]): IncomingOffersInboxSummary {
  return {
    rfqCount: items.length,
    offerCount: items.reduce((sum, item) => sum + item.offers, 0),
    openRFQCount: items.filter((item) => item.status === "published").length,
  };
}
