//==============================================
//apps\web\shared\marketplace\chat\ChatInbox.tsx
//==============================================

"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, MessageCircle, PanelLeftOpen } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Drawer from "@/components/Drawer";
import { useTheme } from "@/components/ui/theme/ThemeProvider";
import ChatComposer from "./components/ChatComposer";
import ChatConversationList from "./components/ChatConversationList";
import ChatMessageList from "./components/ChatMessageList";
import { useChatInbox } from "./hooks/useChatInbox";
import type { ChatPalette } from "./types/chat.types";

export default function ChatInbox() {
  const pathname = usePathname();
  const router = useRouter();
  const isBuyerRoute = pathname === "/buyer/chat";
  const { mode, palette } = useTheme();
  const chat = useChatInbox();
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const nearBottomRef = useRef(true);
  const lastMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    const container = messagesScrollRef.current;
    if (!container) return;
    const trackScroll = () => {
      nearBottomRef.current = container.scrollHeight - container.scrollTop - container.clientHeight < 120;
    };
    container.addEventListener("scroll", trackScroll, { passive: true });
    return () => container.removeEventListener("scroll", trackScroll);
  }, []);

  useEffect(() => {
    const container = messagesScrollRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "auto" });
    nearBottomRef.current = true;
    lastMessageIdRef.current = null;
  }, [chat.conversationId]);

  useEffect(() => {
    const lastMessageId = chat.messages[chat.messages.length - 1]?.id ?? null;
    const isNewMessage = Boolean(lastMessageId && lastMessageId !== lastMessageIdRef.current);
    lastMessageIdRef.current = lastMessageId;
    const container = messagesScrollRef.current;
    if (isNewMessage && nearBottomRef.current && container) {
      container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
    }
  }, [chat.messages]);

  const conversationList = (mobile = false) => (
    <ChatConversationList
      conversations={chat.conversations}
      selectedId={chat.conversationId}
      search={chat.search}
      onSearchChange={chat.setSearch}
      onSelect={chat.selectConversation}
      loading={chat.conversationsLoading}
      mobile={mobile}
    />
  );

  const frameClass = isBuyerRoute
    ? "h-full min-h-0 w-full overflow-hidden"
    : "h-[calc(100dvh-172px)] min-h-[360px] w-full overflow-hidden";

  return (
    <>
      <div className={frameClass}>
          <div className="grid h-full min-h-0 grid-cols-1 bg-[var(--card)] sm:grid-cols-[minmax(240px,300px)_minmax(0,1fr)] lg:grid-cols-[340px_minmax(0,1fr)] 2xl:grid-cols-[380px_minmax(0,1fr)]">
            <aside className="hidden min-h-0 border-r border-[var(--border-soft)] bg-[var(--surface-soft)] sm:block">
              {conversationList()}
            </aside>

            <section className="relative flex min-h-0 min-w-0 flex-col bg-[var(--surface-soft)]">
              <header className="z-10 flex shrink-0 items-center gap-3 border-b border-[var(--border-soft)] bg-[var(--card)] px-4 py-3.5 sm:px-5">
                {isBuyerRoute && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.history.length > 1) router.back();
                      else router.push("/products");
                    }}
                    aria-label="Kembali ke halaman sebelumnya"
                    title="Kembali"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-soft)] transition hover:bg-[var(--surface-soft)] hover:text-[var(--fg)]"
                  >
                    <ArrowLeft size={19} />
                  </button>
                )}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
                  {chat.activeConversation?.other_user_name?.trim().charAt(0).toUpperCase() || <MessageCircle size={19} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[var(--fg)]">
                    {chat.activeConversation?.other_user_name || "Percakapan"}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-soft)]">
                    {chat.activeConversation?.type === "rfq_negotiation"
                      ? `Negosiasi RFQ · ${chat.activeConversation.context_reference || chat.activeConversation.context_title || ""}`
                      : chat.activeConversation ? "Percakapan marketplace" : "Pilih percakapan untuk mulai mengobrol"}
                  </p>
                </div>
                {chat.conversations.length > 0 && (
                  <button
                    type="button"
                    onClick={() => chat.setConversationDrawerOpen(true)}
                    className="ml-auto inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--fg)] transition hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] sm:hidden"
                  >
                    <PanelLeftOpen size={15} /> Daftar chat
                  </button>
                )}
              </header>

              <ChatMessageList
                messages={chat.messages}
                currentUserId={chat.currentUserId}
                activeConversation={chat.activeConversation}
                palette={palette as ChatPalette}
                loadError={chat.loadError}
                loading={chat.messagesLoading}
                scrollRef={messagesScrollRef}
                onEdit={chat.editMessage}
                onDelete={chat.deleteMessage}
              />

              <ChatComposer
                disabled={!chat.conversationId}
                text={chat.text}
                setText={chat.setText}
                sending={chat.sending}
                onSend={() => void chat.sendMessage()}
                mode={String(mode)}
              />
            </section>
          </div>
      </div>

      <Drawer
        open={chat.conversationDrawerOpen}
        onClose={() => chat.setConversationDrawerOpen(false)}
        title="Percakapan"
        description="Pilih percakapan untuk melanjutkan obrolan."
        size="md"
        contentClassName="!p-0"
      >
        {conversationList(true)}
      </Drawer>
    </>
  );
}
