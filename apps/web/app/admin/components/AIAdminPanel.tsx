//========================================================
// D:\aruna\apps\web\app\admin\components\AIAdminPanel.tsx
//========================================================

"use client";

import { useState } from "react";
import { Bot, X, Send, Bug, Layers, Briefcase, Zap } from "lucide-react";

type Message = {
  role: "user" | "ai";
  content: string;
};

type ContextType = {
  type: "file" | "error" | "api" | "note";
  title?: string;
  content: string;
};

export default function AIAdminPanel() {
  const [open, setOpen] = useState(true);
  const [mode, setMode] =
    useState<"debug" | "architect" | "business" | "quick">("debug");

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 CONTEXT STATE (OPSIONAL)
  const [contextType, setContextType] =
    useState<ContextType["type"]>("file");
  const [contextTitle, setContextTitle] = useState("");
  const [contextContent, setContextContent] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content:
        "Saya Aruna AI Admin 🤍\nPilih mode, lalu kirim pertanyaan.\nJika ada error / file / log, tempelkan di kolom context.",
    },
  ]);

  // =====================================================
  // SEND MESSAGE → CONNECT TO AI ADMIN BACKEND
  // =====================================================
  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage = input;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);
    setInput("");
    setLoading(true);

    try {
      const body: any = {
        message: userMessage,
        mode,
      };

      // 🔹 Kirim context HANYA jika ada isinya
      if (contextContent.trim()) {
        body.context = {
          type: contextType,
          title: contextTitle || undefined,
          content: contextContent,
        };
      }

      const res = await fetch("/api/admin/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        throw new Error("Gagal menghubungi AI Engine");
      }

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: data.answer ?? "⚠️ AI tidak mengembalikan jawaban.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content:
            "❌ Terjadi kesalahan saat memproses permintaan.\nCek backend / log server.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  // =====================================================
  // COLLAPSED BUTTON
  // =====================================================
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-50 rounded-full p-3 shadow-lg bg-black text-white"
      >
        <Bot />
      </button>
    );
  }

  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="fixed right-0 top-16 h-[calc(100%-4rem)] w-[420px] z-50 bg-white dark:bg-[#0f1115] border-l border-gray-200 dark:border-gray-800 flex flex-col rounded-tl-2xl shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-2 font-semibold">
          <Bot className="w-5 h-5" />
          AI Admin – Aruna
        </div>
        <button onClick={() => setOpen(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-2 px-3 py-2 border-b border-gray-200 dark:border-gray-800">
        <ModeButton label="Debug" icon={<Bug />} active={mode === "debug"} onClick={() => setMode("debug")} />
        <ModeButton label="Architect" icon={<Layers />} active={mode === "architect"} onClick={() => setMode("architect")} />
        <ModeButton label="Business" icon={<Briefcase />} active={mode === "business"} onClick={() => setMode("business")} />
        <ModeButton label="Quick" icon={<Zap />} active={mode === "quick"} onClick={() => setMode("quick")} />
      </div>

      {/* Context Input (OPSIONAL) */}
      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-800 space-y-2 text-xs">
        <div className="flex gap-2">
          <select
            value={contextType}
            onChange={(e) => setContextType(e.target.value as any)}
            className="border rounded px-2 py-1 bg-white dark:bg-[#0f1115]"
          >
            <option value="file">File</option>
            <option value="error">Error</option>
            <option value="api">API</option>
            <option value="note">Catatan</option>
          </select>

          <input
            value={contextTitle}
            onChange={(e) => setContextTitle(e.target.value)}
            placeholder="Judul context (opsional)"
            className="flex-1 border rounded px-2 py-1 bg-white dark:bg-[#0f1115]"
          />
        </div>

        <textarea
          value={contextContent}
          onChange={(e) => setContextContent(e.target.value)}
          placeholder="Tempelkan file / error log / response API di sini (opsional)"
          rows={3}
          className="w-full resize-none border rounded px-2 py-1 bg-white dark:bg-[#0f1115]"
        />
      </div>

      {/* Chat */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <div
              className={
                m.role === "user"
                  ? "inline-block bg-black text-white rounded-lg px-3 py-2"
                  : "inline-block bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2"
              }
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-left">
            <div className="inline-block bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2 opacity-70">
              Aruna sedang berpikir…
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800 flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Mode: ${mode} – tulis pertanyaan utama`}
          className="flex-1 resize-none rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#0f1115] p-2 text-sm"
          rows={2}
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          className="rounded-md bg-black text-white px-3 flex items-center justify-center disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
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
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs border ${
        active
          ? "bg-black text-white border-black"
          : "border-gray-300 dark:border-gray-700"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
