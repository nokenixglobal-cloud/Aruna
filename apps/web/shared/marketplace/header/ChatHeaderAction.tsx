//=======================================================
// apps\web\components\ui\header-icons\ChatIconPublic.tsx
//=======================================================

"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

export default function ChatHeaderAction({ href = "/buyer/chat" }: { href?: string }) {

  // =====================================================
  // STATE
  // =====================================================

  const [count, setCount] =
    useState(0);

  const [open, setOpen] =
    useState(false);

  const closeTimeout =
    useRef<NodeJS.Timeout | null>(
      null,
    );

  // =====================================================
  // FETCH UNREAD COUNT
  // =====================================================

  useEffect(() => {

    let mounted = true;

    const fetchUnread =
      async () => {

        if (document.hidden) {
          return;
        }

        try {

          const response =
            await fetch(
              "/api/chat/unread-count",
              {
                credentials:
                  "include",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Failed to fetch unread count",
            );
          }

          const data =
            await response.json();

          if (!mounted) {
            return;
          }

          setCount(
            Number(data?.count) || 0,
          );

        } catch {

          if (mounted) {
            setCount(0);
          }

        }
      };

    fetchUnread();
    window.addEventListener("chat:updated", fetchUnread);

    const interval =
      setInterval(
        fetchUnread,
        10000,
      );

    return () => {

      mounted = false;

      clearInterval(
        interval,
      );
      window.removeEventListener("chat:updated", fetchUnread);

      if (
        closeTimeout.current
      ) {
        clearTimeout(
          closeTimeout.current,
        );
      }

    };

  }, []);

  // =====================================================
  // OPEN PREVIEW
  // =====================================================

  const handleMouseEnter =
    () => {

      if (
        closeTimeout.current
      ) {
        clearTimeout(
          closeTimeout.current,
        );

        closeTimeout.current =
          null;
      }

      setOpen(true);
    };

  // =====================================================
  // CLOSE PREVIEW
  // =====================================================

  const handleMouseLeave =
    () => {

      closeTimeout.current =
        setTimeout(
          () => {
            setOpen(false);
          },
          120,
        );

    };

  // =====================================================
  // RENDER
  // =====================================================

  return (

    <div
      className="
        relative
        z-50
      "
      onMouseEnter={
        handleMouseEnter
      }
      onMouseLeave={
        handleMouseLeave
      }
    >

      {/* =================================================
          CHAT BUTTON
      ================================================= */}

      <Link
        href={href}
        aria-label="Chat"
        title="Chat"
        className="
          group
          relative
          flex
          h-10
          w-10
          items-center
          justify-center
          rounded-xl
          border
          border-transparent
          text-[var(--fg)]
          transition-all
          duration-200
          hover:border-[var(--border-soft)]
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
          active:scale-95
        "
      >

        {/* ICON */}

        <MessageCircle
          size={19}
          strokeWidth={1.8}
          className="
            transition-transform
            duration-200
            group-hover:scale-105
          "
        />

        {/* =================================================
            UNREAD BADGE
        ================================================= */}

        {count > 0 && (

          <span
            className="
              absolute
              -right-1
              -top-1
              flex
              h-4
              min-w-[16px]
              items-center
              justify-center
              rounded-full
              bg-[var(--danger)]
              px-1
              text-[9px]
              font-bold
              leading-none
              text-white
              shadow-sm
              ring-2
              ring-[var(--surface)]
            "
          >
            {count > 99
              ? "99+"
              : count}
          </span>

        )}

      </Link>


      {/* =================================================
          HOVER PREVIEW
      ================================================= */}

      {open && (

        <>

          {/* =================================================
              HOVER BRIDGE
          ================================================= */}

          <div
            className="
              absolute
              right-0
              top-full
              h-3
              w-[380px]
            "
          />


          {/* =================================================
              POPUP
          ================================================= */}

          <div
            className="
              absolute
              right-0
              top-[calc(100%+12px)]
              z-[999]
              w-[360px]
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-[0_20px_60px_rgba(0,0,0,0.18)]
              backdrop-blur-2xl
              sm:w-[380px]
            "
          >

            {/* =================================================
                TOP ACCENT
            ================================================= */}

            <div
              className="
                h-px
                w-full
                bg-gradient-to-r
                from-transparent
                via-[var(--primary)]
                to-transparent
                opacity-80
              "
            />


            <div
              className="
                p-5
              "
            >

              {/* =================================================
                  HEADER
              ================================================= */}

              <div
                className="
                  flex
                  items-start
                  gap-3
                "
              >

                <div
                  className="
                    flex
                    h-10
                    w-10
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    bg-[var(--brand-primary-soft)]
                    text-[var(--brand-primary)]
                  "
                >
                  <MessageCircle
                    size={18}
                  />
                </div>


                <div
                  className="
                    min-w-0
                    flex-1
                  "
                >

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Pesan
                  </p>

                  <p
                    className="
                      mt-0.5
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Ringkasan aktivitas
                    pesan Anda.
                  </p>

                </div>

              </div>


              {/* =================================================
                  STATUS
              ================================================= */}

              <div
                className="
                  mt-4
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  p-4
                "
              >

                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-4
                  "
                >

                  <div>

                    <p
                      className="
                        text-[10px]
                        font-semibold
                        uppercase
                        tracking-[0.14em]
                        text-[var(--text-soft)]
                      "
                    >
                      Pesan belum dibaca
                    </p>

                    <p
                      className="
                        mt-1
                        text-xl
                        font-bold
                        tracking-tight
                        text-[var(--fg)]
                      "
                    >
                      {count}
                    </p>

                  </div>


                  {/* STATUS DOT */}

                  <div
                    className="
                      flex
                      h-9
                      w-9
                      items-center
                      justify-center
                      rounded-full
                      bg-[var(--brand-primary-soft)]
                    "
                  >
                    <span
                      className="
                        h-2
                        w-2
                        rounded-full
                        bg-[var(--brand-primary)]
                        shadow-[0_0_10px_var(--brand-primary)]
                      "
                    />
                  </div>

                </div>

              </div>


              {/* =================================================
                  MESSAGE
              ================================================= */}

              <p
                className="
                  mt-3
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {count > 0
                  ? `Anda memiliki ${count} pesan yang belum dibaca.`
                  : "Tidak ada pesan baru yang belum dibaca."}
              </p>


              {/* =================================================
                  ACTION
              ================================================= */}

              <div
                className="
                  mt-4
                  border-t
                  border-[var(--border-soft)]
                  pt-4
                "
              >

                <Link
                  href={href}
                  className="
                    flex
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-[var(--primary)]
                    px-4
                    py-2.5
                    text-xs
                    font-semibold
                    text-[var(--primary-foreground)]
                    transition-all
                    duration-200
                    hover:opacity-90
                    hover:shadow-lg
                    active:scale-[0.98]
                  "
                >
                  Buka Chat
                  <span aria-hidden="true">
                    →
                  </span>
                </Link>

              </div>

            </div>

          </div>

        </>

      )}

    </div>
  );
}
