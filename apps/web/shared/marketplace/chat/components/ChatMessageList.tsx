"use client";

import { Fragment, useState, type RefObject } from "react";
import { Check, CheckCheck, MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import type { ChatConversation, ChatMessage, ChatPalette } from "../types/chat.types";
import { parseProductMessage, parseRFQOfferMessage, renderChatMessage } from "../utils/chatMessage.utils";
import ChatProductMessageCard from "./ChatProductMessageCard";
import ChatRFQOfferCard from "./ChatRFQOfferCard";

type Props = {
  messages: ChatMessage[];
  currentUserId: string;
  activeConversation: ChatConversation | null;
  palette: ChatPalette;
  loadError: string;
  loading: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
  onEdit: (messageId: string, content: string) => Promise<void>;
  onDelete: (messageId: string) => Promise<void>;
};

export default function ChatMessageList({
  messages,
  currentUserId,
  activeConversation,
  palette,
  loadError,
  loading,
  scrollRef,
  onEdit,
  onDelete,
}: Props) {
  const [menuId, setMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const visibleMessages = messages.filter((message) => message?.id && message.content);
  let previousDay = "";

  const saveEdit = async (messageId: string) => {
    if (!editText.trim()) return;
    setActionError("");
    try {
      await onEdit(messageId, editText.trim());
      setEditingId(null);
      setEditText("");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Pesan gagal diperbarui.");
    }
  };

  const confirmDelete = async (messageId: string) => {
    setActionError("");
    try {
      await onDelete(messageId);
      setDeleteId(null);
      setMenuId(null);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Pesan gagal dihapus.");
    }
  };

  return (
    <div
      ref={scrollRef}
      className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-6 sm:px-8 sm:py-8"
      style={{
        backgroundColor: "var(--surface-soft)",
        backgroundImage: "radial-gradient(ellipse at top, var(--brand-primary-soft), transparent 54%)",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-0 w-[min(55%,520px)]"
        style={{
          backgroundImage: "url('/patterns/papua-chat-motif.svg')",
          backgroundSize: "190px 190px",
          backgroundRepeat: "repeat",
          opacity: 0.34,
          maskImage: "linear-gradient(to left, black 0%, transparent 100%)",
        }}
      />
      {loading ? (
        <div className="relative z-10 flex min-h-full items-center justify-center text-sm text-[var(--text-soft)]">
          <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-[var(--border-soft)] border-t-[var(--brand-primary)]" />
          Memuat percakapan...
        </div>
      ) : visibleMessages.length === 0 ? (
        <div className="relative z-10 flex min-h-full items-center justify-center">
          <div className="max-w-sm rounded-2xl border border-[var(--border-soft)] bg-[var(--card)]/85 px-6 py-5 text-center shadow-sm backdrop-blur-sm">
            <p className="text-sm font-semibold text-[var(--fg)]">
              {loadError ? "Percakapan tidak dapat dibuka" : "Belum ada pesan"}
            </p>
            <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
              {loadError || (activeConversation ? "Kirim pesan untuk memulai percakapan." : "Pilih percakapan untuk mulai mengobrol.")}
            </p>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-end gap-2">
          {visibleMessages.map((message) => {
            const mine = message.sender_id === currentUserId;
            const dayKey = getDayKey(message.created_at);
            const showDay = dayKey !== previousDay;
            previousDay = dayKey;
            const product = message.message_type === "product" ? parseProductMessage(message.content) : null;
            const rfqOffer = message.message_type === "rfq_offer" ? parseRFQOfferMessage(message.content) : null;
            const editing = editingId === message.id;
            const confirmingDelete = deleteId === message.id;

            return (
              <Fragment key={message.id}>
                {showDay && (
                  <div className="my-3 flex justify-center">
                    <span className="rounded-full border border-[var(--border-soft)] bg-[var(--card)]/85 px-3 py-1 text-[10px] font-semibold text-[var(--text-soft)] shadow-sm backdrop-blur-sm">
                      {formatDayLabel(message.created_at)}
                    </span>
                  </div>
                )}
                <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <article
                    className={`group relative max-w-[92%] rounded-[20px] px-4 py-3 text-sm shadow-sm sm:max-w-[72%] ${mine ? "rounded-br-md text-white" : "rounded-bl-md border border-[var(--border-soft)] bg-[var(--card)]/95 text-[var(--fg)] backdrop-blur-sm"}`}
                    style={mine ? { background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})` } : undefined}
                  >
                    {mine && !editing && message.message_type !== "rfq_offer" && (
                      <div className="absolute right-1.5 top-1.5 z-10">
                        <button
                          type="button"
                          aria-label="Opsi pesan"
                          aria-expanded={menuId === message.id}
                          onClick={() => { setMenuId(menuId === message.id ? null : message.id); setActionError(""); }}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-white/75 opacity-100 transition hover:bg-white/15 hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <MoreHorizontal size={17} />
                        </button>
                        {menuId === message.id && (
                          <div className="absolute right-0 top-8 z-20 min-w-36 overflow-hidden rounded-xl border border-[var(--border-soft)] bg-[var(--card)] p-1 text-[var(--fg)] shadow-xl">
                            {message.message_type !== "product" && (
                              <button
                                type="button"
                                onClick={() => { setEditingId(message.id); setEditText(message.content); setMenuId(null); }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium hover:bg-[var(--surface-soft)]"
                              >
                                <Pencil size={14} /> Edit pesan
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => { setDeleteId(message.id); setMenuId(null); }}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                            >
                              <Trash2 size={14} /> Hapus pesan
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {editing ? (
                      <div className="min-w-[min(68vw,360px)] space-y-2">
                        <textarea
                          autoFocus
                          value={editText}
                          onChange={(event) => setEditText(event.target.value)}
                          maxLength={10000}
                          rows={Math.min(5, Math.max(2, editText.split("\n").length))}
                          className="w-full resize-y rounded-xl border border-white/25 bg-black/10 px-3 py-2 text-sm leading-5 text-white outline-none placeholder:text-white/60 focus:border-white/60"
                          aria-label="Edit isi pesan"
                        />
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => { setEditingId(null); setEditText(""); }} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-white/80 hover:bg-white/10"><X size={13} /> Batal</button>
                          <button type="button" onClick={() => void saveEdit(message.id)} disabled={!editText.trim()} className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] disabled:opacity-60"><Check size={13} /> Simpan</button>
                        </div>
                      </div>
                    ) : confirmingDelete ? (
                      <div className="space-y-2 pr-2">
                        <p className="text-sm">Hapus pesan ini?</p>
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => setDeleteId(null)} className="rounded-lg px-2.5 py-1.5 text-xs text-white/80 hover:bg-white/10">Batal</button>
                          <button type="button" onClick={() => void confirmDelete(message.id)} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-600">Hapus</button>
                        </div>
                      </div>
                    ) : rfqOffer ? (
                      <>
                        <p className="whitespace-pre-wrap break-words pr-4 leading-5">{rfqOffer.caption || "Konteks penawaran RFQ"}</p>
                        <ChatRFQOfferCard context={rfqOffer} />
                      </>
                    ) : product ? (
                      <>
                        <p className="whitespace-pre-wrap break-words pr-4 leading-5">{product.caption || "Saya ingin bertanya tentang produk ini."}</p>
                        <ChatProductMessageCard product={product} />
                      </>
                    ) : (
                      <p className="whitespace-pre-wrap break-words pr-4 leading-5">{renderChatMessage(message.content)}</p>
                    )}

                    {!editing && !confirmingDelete && (
                      <time className={`mt-1.5 flex items-center justify-end gap-1 text-[9px] ${mine ? "text-white/65" : "text-[var(--text-soft)]"}`}>
                        {formatTime(message.created_at)}
                        {mine && (message.is_read ? <CheckCheck size={13} className="text-cyan-100" /> : <Check size={12} />)}
                      </time>
                    )}
                  </article>
                </div>
              </Fragment>
            );
          })}
          {actionError && <p role="alert" className="mx-auto mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">{actionError}</p>}
        </div>
      )}
    </div>
  );
}

function getDayKey(value?: string) {
  const date = value ? new Date(value) : new Date();
  return Number.isNaN(date.getTime()) ? "unknown" : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function formatTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function formatDayLabel(value?: string) {
  if (!value) return "Tanggal tidak diketahui";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak diketahui";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Hari ini";
  if (date.toDateString() === yesterday.toDateString()) return "Kemarin";
  return date.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}
