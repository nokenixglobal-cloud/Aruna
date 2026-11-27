//====================================================================
//apps\web\shared\marketplace\chat\components\ChatConversationList.tsx
//====================================================================

"use client";

import { MessageCircle, Search } from "lucide-react";
import type { ChatConversation } from "../types/chat.types";

type Props = {
  conversations: ChatConversation[];
  selectedId: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
  mobile?: boolean;
  loading?: boolean;
};

export default function ChatConversationList({
  conversations,
  selectedId,
  search,
  onSearchChange,
  onSelect,
  mobile = false,
  loading = false,
}: Props) {
  const query = search.trim().toLocaleLowerCase("id");
  const visible = conversations.filter((conversation) =>
    `${conversation.other_user_name || "Pengguna"} ${conversation.context_reference || ""} ${conversation.context_title || ""} ${conversation.last_message?.content || ""}`
      .toLocaleLowerCase("id")
      .includes(query),
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {!mobile && (
        <header className="border-b border-[var(--border-soft)] px-5 pb-4 pt-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-[var(--fg)]">Pesan</h1>
              <p className="mt-0.5 text-xs text-[var(--text-soft)]">Percakapan dengan pembeli dan penjual</p>
            </div>
            <span className="rounded-full bg-[var(--brand-primary-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--brand-primary)]">
              {conversations.length} chat
            </span>
          </div>
        </header>
      )}

      <div className="border-b border-[var(--border-soft)] px-4 py-3">
        <label className="flex h-10 items-center gap-2.5 rounded-xl border border-transparent bg-[var(--card)] px-3.5 text-[var(--text-soft)] transition focus-within:border-[var(--brand-primary)]/40 focus-within:ring-2 focus-within:ring-[var(--brand-primary-soft)]">
          <Search size={16} className="shrink-0" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari percakapan..."
            aria-label="Cari percakapan"
            className="min-w-0 flex-1 bg-transparent text-sm text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)]"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1">
        {loading ? (
          <div className="space-y-1 p-2" aria-label="Memuat daftar percakapan">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center gap-3 rounded-xl px-3 py-3">
                <span className="h-12 w-12 animate-pulse rounded-full bg-[var(--surface-soft)]" />
                <span className="flex-1 space-y-2">
                  <span className="block h-3 w-2/3 animate-pulse rounded bg-[var(--surface-soft)]" />
                  <span className="block h-3 w-full animate-pulse rounded bg-[var(--surface-soft)]" />
                </span>
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
              <MessageCircle size={19} />
            </div>
            <p className="mt-3 text-xs font-semibold text-[var(--fg)]">
              {conversations.length ? "Tidak ada hasil" : "Belum ada percakapan"}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-soft)]">
              {conversations.length ? "Coba kata kunci lain." : "Chat penjual dari produk atau buka ruang chat pada negosiasi RFQ."}
            </p>
          </div>
        ) : visible.map((conversation) => {
          const selected = conversation.id === selectedId;
          const name = conversation.other_user_name || "Pengguna";
          const unread = Number(conversation.unread_count ?? 0);
          return (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelect(conversation.id)}
              className={`group flex w-full items-center gap-3 border-b border-[var(--border-soft)] px-3 py-3 text-left transition ${selected ? "rounded-xl border-b-transparent bg-[var(--brand-primary-soft)]/70" : "hover:rounded-xl hover:border-b-transparent hover:bg-[var(--card)]"}`}
            >
              <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-sm font-bold text-[var(--brand-primary)]">
                {name.trim().charAt(0).toUpperCase() || "P"}
                {unread > 0 && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[var(--card)] bg-[var(--danger)]" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-[var(--fg)]">{name}</span>
                  {conversation.last_message?.created_at && (
                    <span className="shrink-0 text-[10px] text-[var(--text-soft)]">
                      {formatConversationTime(conversation.last_message.created_at)}
                    </span>
                  )}
                </span>
                <span className="mt-1 flex items-center justify-between gap-2">
                  <span className={`truncate text-xs ${unread ? "font-medium text-[var(--fg)]" : "text-[var(--text-soft)]"}`}>
                    {conversation.type === "rfq_negotiation"
                      ? `Negosiasi RFQ · ${conversation.context_reference || conversation.context_title || conversation.last_message?.content || "Percakapan baru"}`
                      : conversation.last_message?.content || "Mulai percakapan"}
                  </span>
                  {unread > 0 && <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] px-1.5 text-[9px] font-bold text-white">{unread > 99 ? "99+" : unread}</span>}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function formatConversationTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  }
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return "Kemarin";
  return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
}
