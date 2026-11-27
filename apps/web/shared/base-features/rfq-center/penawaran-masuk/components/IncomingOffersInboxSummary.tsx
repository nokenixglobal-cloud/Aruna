"use client";

import { ClipboardList, FileSearch, MessagesSquare } from "lucide-react";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import type { IncomingOffersInboxSummary as Summary } from "../types/incoming-offers-inbox.types";

export default function IncomingOffersInboxSummary({ rfqCount, offerCount, openRFQCount }: Summary) {
  return <section aria-label="Ringkasan penawaran masuk" className="grid gap-3 sm:grid-cols-3">
    <SummaryCard icon={ClipboardList} title="RFQ menerima penawaran" value={rfqCount} description="Permintaan yang sudah mendapat respons supplier." accent="primary" />
    <SummaryCard icon={MessagesSquare} title="Total penawaran masuk" value={offerCount} description="Seluruh respons yang perlu ditinjau." accent="blue" />
    <SummaryCard icon={FileSearch} title="RFQ masih dibuka" value={openRFQCount} description="RFQ berstatus dipublikasikan." accent="teal" />
  </section>;
}
