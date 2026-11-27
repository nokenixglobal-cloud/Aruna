//===============================================
// apps/web/app/admin/components/AIAdminPanel.tsx
//===============================================

"use client";

import {
  useState,
  type ReactNode,
} from "react";

import {
  Bot,
  X,
  Send,
  Bug,
  Layers,
  Briefcase,
  Zap,
  Paperclip,
  Sparkles,
  ChevronDown,
} from "lucide-react";

// =====================================================
// TYPES
// =====================================================

type Message = {
  role: "user" | "ai";
  content: string;
};

type ContextType =
  | "file"
  | "error"
  | "api"
  | "note";

type ContextState = {
  type: ContextType;
  title: string;
  content: string;
};

type AIMode =
  | "debug"
  | "architect"
  | "business"
  | "quick";

// =====================================================
// MODE CONFIG
// =====================================================

const MODE_CONFIG: Record<
  AIMode,
  {
    label: string;
    description: string;
    icon: ReactNode;
  }
> = {
  debug: {
    label: "Debug",
    description: "Analisis error & troubleshooting",
    icon: <Bug size={14} />,
  },

  architect: {
    label: "Architect",
    description: "Arsitektur & struktur sistem",
    icon: <Layers size={14} />,
  },

  business: {
    label: "Business",
    description: "Analisis bisnis & operasional",
    icon: <Briefcase size={14} />,
  },

  quick: {
    label: "Quick",
    description: "Jawaban cepat & langsung",
    icon: <Zap size={14} />,
  },
};

// =====================================================
// COMPONENT
// =====================================================

export default function AIAdminPanel() {

  // ===================================================
  // PANEL
  // ===================================================

  const [open, setOpen] =
    useState(true);

  // ===================================================
  // MODE
  // ===================================================

  const [mode, setMode] =
    useState<AIMode>("debug");

  // ===================================================
  // CHAT
  // ===================================================

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [messages, setMessages] =
    useState<Message[]>([
      {
        role: "ai",
        content:
          "Saya Aruna AI Admin 🤍\n\nPilih mode, lalu kirim pertanyaan.\nJika ada error, file, API response, atau log, Anda dapat menambahkannya sebagai context.",
      },
    ]);

  // ===================================================
  // CONTEXT
  // ===================================================

  const [contextType, setContextType] =
    useState<ContextType>("file");

  const [contextTitle, setContextTitle] =
    useState("");

  const [contextContent, setContextContent] =
    useState("");

  // ===================================================
  // SEND MESSAGE
  // ===================================================

  async function sendMessage() {

    if (
      !input.trim() ||
      loading
    ) {
      return;
    }

    const userMessage =
      input.trim();

    // -----------------------------------------------
    // ADD USER MESSAGE
    // -----------------------------------------------

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setInput("");
    setLoading(true);

    try {

      // ---------------------------------------------
      // REQUEST BODY
      // ---------------------------------------------

      const body: {
        message: string;
        mode: AIMode;
        context?: {
          type: ContextType;
          title?: string;
          content: string;
        };
      } = {
        message: userMessage,
        mode,
      };

      // ---------------------------------------------
      // OPTIONAL CONTEXT
      // ---------------------------------------------

      if (
        contextContent.trim()
      ) {
        body.context = {
          type: contextType,
          title:
            contextTitle.trim() ||
            undefined,
          content:
            contextContent,
        };
      }

      // ---------------------------------------------
      // API
      // ---------------------------------------------

      const response =
        await fetch(
          "/api/admin/ai/chat",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify(body),
          },
        );

      if (!response.ok) {
        throw new Error(
          "Gagal menghubungi AI Engine",
        );
      }

      const data =
        await response.json();

      // ---------------------------------------------
      // AI RESPONSE
      // ---------------------------------------------

      setMessages((previous) => [
        ...previous,
        {
          role: "ai",
          content:
            data?.answer ??
            "⚠️ AI tidak mengembalikan jawaban.",
        },
      ]);

    } catch {

      setMessages((previous) => [
        ...previous,
        {
          role: "ai",
          content:
            "❌ Terjadi kesalahan saat memproses permintaan.\n\nCek backend atau log server.",
        },
      ]);

    } finally {

      setLoading(false);

    }
  }

  // ===================================================
  // COLLAPSED BUTTON
  // ===================================================

  if (!open) {

    return (
      <button
        type="button"
        onClick={() =>
          setOpen(true)
        }
        aria-label="Buka Aruna AI Admin"
        title="Aruna AI Admin"
        className="
          fixed
          bottom-5
          right-5
          z-50
          flex
          h-14
          w-14
          items-center
          justify-center
          rounded-2xl
          border
          border-[var(--primary)]
          bg-[var(--primary)]
          text-[var(--primary-foreground)]
          shadow-[0_12px_40px_var(--brand-primary-soft)]
          transition-all
          duration-200
          hover:-translate-y-1
          hover:shadow-2xl
          active:scale-95
        "
      >
        <Bot size={23} />
      </button>
    );
  }

  // ===================================================
  // CURRENT MODE
  // ===================================================

  const currentMode =
    MODE_CONFIG[mode];

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <aside
      className="
        fixed
        right-0
        top-16
        z-50
        flex
        h-[calc(100%-4rem)]
        w-full
        max-w-[440px]
        flex-col
        overflow-hidden
        rounded-tl-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        text-[var(--fg)]
        shadow-[-20px_0_70px_rgba(0,0,0,0.18)]
        backdrop-blur-2xl
      "
    >

      {/* =================================================
          AMBIENT GLOW
      ================================================= */}

      <div
        className="
          pointer-events-none
          absolute
          -right-24
          -top-24
          h-64
          w-64
          rounded-full
          bg-[var(--brand-primary-soft)]
          blur-3xl
        "
      />

      {/* =================================================
          HEADER
      ================================================= */}

      <header
        className="
          relative
          flex
          shrink-0
          items-center
          justify-between
          border-b
          border-[var(--border-soft)]
          px-5
          py-4
        "
      >

        <div className="flex items-center gap-3">

          {/* AI ICON */}

          <div
            className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-2xl
              bg-[var(--primary)]
              text-[var(--primary-foreground)]
              shadow-lg
            "
          >
            <Bot size={19} />
          </div>

          {/* TITLE */}

          <div>

            <div
              className="
                flex
                items-center
                gap-2
                text-sm
                font-bold
              "
            >
              Aruna AI Admin

              <span
                className="
                  rounded-full
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  px-2
                  py-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--brand-primary)]
                "
              >
                AI
              </span>
            </div>

            <p
              className="
                mt-0.5
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Intelligence workspace
            </p>

          </div>

        </div>

        {/* CLOSE */}

        <button
          type="button"
          onClick={() =>
            setOpen(false)
          }
          aria-label="Tutup AI Admin"
          className="
            flex
            h-9
            w-9
            items-center
            justify-center
            rounded-xl
            text-[var(--text-soft)]
            transition-colors
            hover:bg-[var(--surface-soft)]
            hover:text-[var(--fg)]
          "
        >
          <X size={18} />
        </button>

      </header>


      {/* =================================================
          MODE SELECTOR
      ================================================= */}

      <section
        className="
          relative
          shrink-0
          border-b
          border-[var(--border-soft)]
          p-3
        "
      >

        <div
          className="
            mb-2
            flex
            items-center
            justify-between
          "
        >

          <span
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-[0.18em]
              text-[var(--text-soft)]
            "
          >
            AI Mode
          </span>

          <span
            className="
              flex
              items-center
              gap-1
              text-[9px]
              text-[var(--brand-primary)]
            "
          >
            <Sparkles size={11} />
            {currentMode.label}
          </span>

        </div>

        <div
          className="
            grid
            grid-cols-4
            gap-1.5
          "
        >

          {(
            Object.keys(
              MODE_CONFIG,
            ) as AIMode[]
          ).map((item) => {

            const config =
              MODE_CONFIG[item];

            return (
              <ModeButton
                key={item}
                label={config.label}
                icon={config.icon}
                active={
                  mode === item
                }
                onClick={() =>
                  setMode(item)
                }
              />
            );

          })}

        </div>

        <p
          className="
            mt-2
            px-1
            text-[9px]
            leading-4
            text-[var(--text-soft)]
          "
        >
          {currentMode.description}
        </p>

      </section>


      {/* =================================================
          CONTEXT
      ================================================= */}

      <section
        className="
          relative
          shrink-0
          border-b
          border-[var(--border-soft)]
          p-3
        "
      >

        <div
          className="
            mb-2
            flex
            items-center
            justify-between
          "
        >

          <div
            className="
              flex
              items-center
              gap-2
              text-[10px]
              font-semibold
            "
          >
            <Paperclip
              size={13}
              className="text-[var(--brand-primary)]"
            />

            Context
          </div>

          <span
            className="
              text-[9px]
              text-[var(--text-soft)]
            "
          >
            Opsional
          </span>

        </div>


        {/* CONTEXT TYPE + TITLE */}

        <div
          className="
            flex
            gap-2
          "
        >

          <div
            className="
              relative
              w-[105px]
            "
          >

            <select
              value={contextType}
              onChange={(event) =>
                setContextType(
                  event.target
                    .value as ContextType,
                )
              }
              className="
                h-9
                w-full
                appearance-none
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-3
                pr-7
                text-[10px]
                text-[var(--fg)]
                outline-none
                transition
                focus:border-[var(--brand-primary)]
                focus:ring-2
                focus:ring-[var(--brand-primary-soft)]
              "
            >
              <option value="file">
                File
              </option>

              <option value="error">
                Error
              </option>

              <option value="api">
                API
              </option>

              <option value="note">
                Catatan
              </option>
            </select>

            <ChevronDown
              size={13}
              className="
                pointer-events-none
                absolute
                right-2
                top-1/2
                -translate-y-1/2
                text-[var(--text-soft)]
              "
            />

          </div>


          <input
            value={contextTitle}
            onChange={(event) =>
              setContextTitle(
                event.target.value,
              )
            }
            placeholder="Judul context"
            className="
              h-9
              min-w-0
              flex-1
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-3
              text-[10px]
              text-[var(--fg)]
              outline-none
              placeholder:text-[var(--text-soft)]
              focus:border-[var(--brand-primary)]
              focus:ring-2
              focus:ring-[var(--brand-primary-soft)]
            "
          />

        </div>


        {/* CONTEXT CONTENT */}

        <textarea
          value={contextContent}
          onChange={(event) =>
            setContextContent(
              event.target.value,
            )
          }
          placeholder="Tempelkan file, error log, response API, atau catatan..."
          rows={3}
          className="
            mt-2
            w-full
            resize-none
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            px-3
            py-2
            text-[10px]
            leading-4
            text-[var(--fg)]
            outline-none
            placeholder:text-[var(--text-soft)]
            focus:border-[var(--brand-primary)]
            focus:ring-2
            focus:ring-[var(--brand-primary-soft)]
          "
        />

      </section>


      {/* =================================================
          CHAT
      ================================================= */}

      <main
        className="
          relative
          flex-1
          overflow-y-auto
          p-4
        "
      >

        <div
          className="
            space-y-4
          "
        >

          {messages.map(
            (message, index) => {

              const isUser =
                message.role ===
                "user";

              return (
                <div
                  key={index}
                  className={
                    isUser
                      ? "flex justify-end"
                      : "flex justify-start"
                  }
                >

                  <div
                    className={`
                      max-w-[88%]
                      rounded-2xl
                      px-4
                      py-3
                      text-xs
                      leading-5
                      whitespace-pre-wrap
                      shadow-sm
                      ${
                        isUser
                          ? `
                            rounded-br-md
                            bg-[var(--primary)]
                            text-[var(--primary-foreground)]
                          `
                          : `
                            rounded-bl-md
                            border
                            border-[var(--border-soft)]
                            bg-[var(--surface-soft)]
                            text-[var(--fg)]
                          `
                      }
                    `}
                  >
                    {message.content}
                  </div>

                </div>
              );

            },
          )}


          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (
            <div
              className="
                flex
                justify-start
              "
            >

              <div
                className="
                  flex
                  items-center
                  gap-2
                  rounded-2xl
                  rounded-bl-md
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >

                <span
                  className="
                    flex
                    gap-1
                  "
                >
                  <span
                    className="
                      h-1.5
                      w-1.5
                      animate-pulse
                      rounded-full
                      bg-[var(--brand-primary)]
                    "
                  />

                  <span
                    className="
                      h-1.5
                      w-1.5
                      animate-pulse
                      rounded-full
                      bg-[var(--brand-primary)]
                      [animation-delay:150ms]
                    "
                  />

                  <span
                    className="
                      h-1.5
                      w-1.5
                      animate-pulse
                      rounded-full
                      bg-[var(--brand-primary)]
                      [animation-delay:300ms]
                    "
                  />
                </span>

                Aruna sedang berpikir…

              </div>

            </div>
          )}

        </div>

      </main>


      {/* =================================================
          INPUT
      ================================================= */}

      <footer
        className="
          relative
          shrink-0
          border-t
          border-[var(--border-soft)]
          bg-[var(--card)]
          p-3
        "
      >

        <div
          className="
            flex
            items-end
            gap-2
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            p-2
            transition
            focus-within:border-[var(--brand-primary)]
            focus-within:ring-2
            focus-within:ring-[var(--brand-primary-soft)]
          "
        >

          <textarea
            value={input}
            onChange={(event) =>
              setInput(
                event.target.value,
              )
            }
            onKeyDown={(event) => {

              if (
                event.key === "Enter" &&
                !event.shiftKey
              ) {
                event.preventDefault();

                sendMessage();
              }

            }}
            placeholder={`Mode ${currentMode.label} — tulis pertanyaan...`}
            rows={2}
            disabled={loading}
            className="
              min-h-[52px]
              flex-1
              resize-none
              bg-transparent
              px-2
              py-1
              text-xs
              leading-5
              text-[var(--fg)]
              outline-none
              placeholder:text-[var(--text-soft)]
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          />


          <button
            type="button"
            onClick={sendMessage}
            disabled={
              loading ||
              !input.trim()
            }
            aria-label="Kirim pesan"
            title="Kirim pesan"
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              bg-[var(--primary)]
              text-[var(--primary-foreground)]
              shadow-md
              transition-all
              duration-200
              hover:-translate-y-0.5
              hover:shadow-lg
              disabled:pointer-events-none
              disabled:opacity-40
            "
          >
            <Send
              size={16}
            />
          </button>

        </div>


        <p
          className="
            mt-2
            text-center
            text-[8px]
            text-[var(--text-soft)]
          "
        >
          Enter untuk mengirim · Shift + Enter untuk baris baru
        </p>

      </footer>

    </aside>
  );
}


// =====================================================
// MODE BUTTON
// =====================================================

function ModeButton({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: ReactNode;
  active: boolean;
  onClick: () => void;
}) {

  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`
        flex
        min-w-0
        items-center
        justify-center
        gap-1.5
        rounded-xl
        border
        px-2
        py-2
        text-[9px]
        font-semibold
        transition-all
        duration-200

        ${
          active
            ? `
              border-[var(--primary)]
              bg-[var(--primary)]
              text-[var(--primary-foreground)]
              shadow-sm
            `
            : `
              border-[var(--border-soft)]
              bg-[var(--surface)]
              text-[var(--text-soft)]
              hover:border-[var(--brand-primary)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            `
        }
      `}
    >

      <span className="shrink-0">
        {icon}
      </span>

      <span className="truncate">
        {label}
      </span>

    </button>
  );
}