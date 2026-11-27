//============================================================
//apps\web\shared\marketplace\chat\components\ChatComposer.tsx
//============================================================

"use client";

import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import EmojiPicker, { Theme } from "emoji-picker-react";
import { SendHorizonal, Smile } from "lucide-react";
import ActionButton from "@/components/ui/buttons/ActionButton";

type Props = {
  disabled: boolean;
  text: string;
  setText: Dispatch<SetStateAction<string>>;
  sending: boolean;
  onSend: () => void;
  mode: string;
};

export default function ChatComposer({ disabled, text, setText, sending, onSend, mode }: Props) {
  const [showEmoji, setShowEmoji] = useState(false);
  const emojiRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(event.target as Node)) setShowEmoji(false);
    };
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
  }, [text]);

  return (
      <form
        onSubmit={(event) => { event.preventDefault(); onSend(); }}
        className="relative z-30 flex shrink-0 items-end gap-2 border-t border-[var(--border-soft)] bg-[var(--card)] px-3 py-3 sm:gap-3 sm:px-5 sm:py-4"
      >
        <div ref={emojiRef} className="relative shrink-0">
          <button type="button" disabled={disabled} onClick={() => setShowEmoji((open) => !open)} aria-label="Pilih emoji" aria-expanded={showEmoji} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] text-[var(--text-soft)] transition hover:border-[var(--brand-primary)] hover:bg-[var(--brand-primary-soft)] hover:text-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-50">
            <Smile size={18} />
          </button>
          {showEmoji && (
            <div className="absolute bottom-[calc(100%+8px)] left-0 z-[80] max-w-[calc(100vw-3rem)] overflow-hidden rounded-2xl border border-[var(--border-soft)] shadow-2xl shadow-black/20">
              <EmojiPicker onEmojiClick={(emoji) => setText((current) => current + emoji.emoji)} theme={mode === "dark" ? Theme.DARK : Theme.LIGHT} height={360} width="min(350px, calc(100vw - 3rem))" />
            </div>
          )}
        </div>
        <textarea
          ref={textareaRef}
          placeholder="Tulis pesan..."
          aria-label="Tulis pesan"
          disabled={disabled}
          value={text}
          rows={1}
          maxLength={10000}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSend();
            }
          }}
          className="max-h-[140px] min-h-10 flex-1 resize-none rounded-xl border border-[var(--border-soft)] bg-[var(--surface-soft)] px-4 py-2.5 text-sm leading-5 text-[var(--fg)] outline-none placeholder:text-[var(--text-soft)] transition focus:border-[var(--brand-primary)] focus:bg-[var(--card)] focus:ring-2 focus:ring-[var(--brand-primary)]/15 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <ActionButton type="submit" disabled={disabled || sending || !text.trim()} loading={sending} aria-label="Kirim pesan">
          <SendHorizonal size={18} strokeWidth={2.2} />
        </ActionButton>
      </form>
  );
}
