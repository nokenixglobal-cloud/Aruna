//=============================================
// D:\aruna\apps\web\app\(public)\chat\page.tsx
//=============================================

"use client";

import { useEffect, useRef, useState } from "react";
import PageHeader from "@/components/ui/common/PageHeader";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmojiPicker, { Theme } from "emoji-picker-react";
import ActionButton from "@/components/ui/buttons/ActionButton";
import EmptyState from "@/components/ui/common/EmptyState";
import { SendHorizonal, Smile } from "lucide-react";

type Message = {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
	const emojiRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEmoji, setShowEmoji] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const conversationId = "demo-room";

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/chat/${conversationId}`, {
          credentials: "include",
        });
        const data = await res.json();
        setMessages(Array.isArray(data) ? data : data.messages || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim()) return;

    const res = await fetch("/api/chat/send", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, content: text }),
    });

    const msg = await res.json();
    setMessages((m) => [...m, msg]);
    setText("");
  };

		useEffect(() => {
		const handleClickOutside = (e: MouseEvent) => {
			if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
				setShowEmoji(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);


  if (loading)
    return <EmptyState title="Membuka Chat" description="Mengambil percakapan..." />;

  return (
    <div className="max-w-[1536px] mx-auto px-8 space-y-8">
      <PageHeader
        title="Chat"
        subtitle="Komunikasi langsung dengan penjual atau pembeli"
      />

      <GlassCard className="p-0 overflow-hidden flex flex-col min-h-[60vh]">

        {/* ================= MESSAGE AREA ================= */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 dark:bg-neutral-900">
          {messages.length === 0 && (
            <EmptyState title="Belum Ada Pesan" description="Mulai percakapan sekarang" />
          )}

          {messages
            .filter((msg) => msg && msg.id && msg.content)
            .map((msg) => {
              const isMe = msg.sender_id === "me";
              return (
                <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm shadow
                      ${
                        isMe
                          ? "bg-emerald-600 text-white rounded-br-md"
                          : "bg-white dark:bg-neutral-800 border dark:border-neutral-700"
                      }`}
                  >
                    <p>{msg.content}</p>
                    <span className="block text-[10px] opacity-60 mt-1">
                      {msg.created_at ? new Date(msg.created_at).toLocaleTimeString() : ""}
                    </span>
                  </div>
                </div>
              );
            })}

          <div ref={messagesEndRef} />
        </div>

        {/* ================= INPUT AREA ================= */}
        <div className="border-t dark:border-neutral-800 p-4 bg-white dark:bg-neutral-950 flex gap-3 items-end relative">

          {/* Emoji Button */}
          <button
            onClick={() => setShowEmoji((s) => !s)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800"
          >
            <Smile size={20} />
          </button>

          {/* Emoji Picker */}
					{showEmoji && (
						<div ref={emojiRef} className="absolute bottom-16 left-2 z-50 shadow-xl">
							<EmojiPicker
								onEmojiClick={(emojiData) => setText((t) => t + emojiData.emoji)}
								theme={Theme.AUTO}
								height={420}
								width={350}
							/>
						</div>
					)}

          {/* Textarea */}
          <textarea
            placeholder="Tulis pesan..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = e.target.scrollHeight + "px";
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            rows={1}
            className="flex-1 resize-none rounded-xl border px-4 py-3 text-sm
                       bg-white dark:bg-neutral-900
                       border-neutral-200 dark:border-neutral-700
                       focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <ActionButton onClick={sendMessage}>
            <SendHorizonal size={18} />
          </ActionButton>
        </div>

      </GlassCard>
    </div>
  );
}
