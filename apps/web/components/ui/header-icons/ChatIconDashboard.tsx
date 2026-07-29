//==================================================================
// D:\aruna\apps\web\components\ui\header-icons\ChatIconDasboard.tsx
//==================================================================

"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function ChatIconDashboard() {
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);


  useEffect(() => {
    const fetchUnread = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/chat/unread-count", {
          credentials: "include",
        });
        const data = await res.json();
        setCount(data.count || 0);
      } catch {
        setCount(0);
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="relative z-50"
      onMouseEnter={() => {
        if (closeTimeout.current) clearTimeout(closeTimeout.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        closeTimeout.current = setTimeout(() => setOpen(false), 120);
      }}
    >
      {/* ICON */}
      <Link
        href="/dashboard/chat"
        className="relative p-2 rounded-lg hover:bg-white/10 transition block"
        aria-label="Chat Dashboard"
      >
        <MessageCircle size={20} />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 text-[10px] bg-emerald-500 text-white rounded-full flex items-center justify-center">
            {count}
          </span>
        )}
      </Link>

      {/* HOVER PREVIEW */}
      {open && (
        <>
          {/* HOVER BRIDGE (penjembatan biar mouse tidak keluar area) */}
          <div className="absolute right-0 top-full h-3 w-[380px]" />

          {/* POPUP */}
            <div className="absolute right-0 top-[calc(100%+12px)]
              w-[360px] sm:w-[380px]
              bg-white dark:bg-neutral-900
              border border-gray-200 dark:border-neutral-700
              rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.15)]
              p-5 z-[999] backdrop-blur-xl">

            <p className="text-sm font-semibold mb-2">Pesanan Pending</p>
            <p className="text-xs text-muted-foreground">
              Ada {count} pesan belum dibaca.
            </p>
            <div className="mt-3 text-center">
              <Link
                href="/dashboard/chat"
                className="text-xs text-blue-600 font-semibold hover:underline"
              >
                Buka chat →
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
