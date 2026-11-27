//=========================================================
// apps\web\components\ui\header-icons\NotificationIcon.tsx
//=========================================================

"use client";

import Link from "next/link";
import {
  Bell,
  ChevronRight,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

type Props = {
  to?: string;
};

export default function NotificationIcon({
  to = "/notifications",
}: Props) {
  // =====================================================
  // STATE
  // =====================================================

  const [count, setCount] =
    useState(0);

  const [open, setOpen] =
    useState(false);

  const closeTimeout =
    useRef<ReturnType<
      typeof setTimeout
    > | null>(null);

  // =====================================================
  // FETCH UNREAD COUNT
  // =====================================================

  useEffect(() => {
    const fetchNotif =
      async () => {
        if (document.hidden) {
          return;
        }

        try {
          const response =
            await fetch(
              "/api/notifications/unread",
              {
                credentials:
                  "include",
                cache:
                  "no-store",
              },
            );

          if (!response.ok) {
            throw new Error(
              "Failed to load notifications",
            );
          }

          const data =
            await response.json();

          setCount(
            Number(data?.count) ||
              0,
          );
        } catch {
          setCount(0);
        }
      };

    fetchNotif();
    window.addEventListener("notifications:updated", fetchNotif);

    const interval =
      setInterval(
        fetchNotif,
        20000,
      );

    return () => {
      clearInterval(interval);
      window.removeEventListener("notifications:updated", fetchNotif);
    };
  }, []);

  // =====================================================
  // CLEANUP TIMEOUT
  // =====================================================

  useEffect(() => {
    return () => {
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
        setTimeout(() => {
          setOpen(false);
        }, 120);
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
          NOTIFICATION BUTTON
      ================================================= */}

      <Link
        href={to}
        aria-label="Notifikasi"
        title="Notifikasi"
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

        <Bell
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
              -right-0.5
              -top-0.5
              flex
              h-[17px]
              min-w-[17px]
              items-center
              justify-center
              rounded-full
              border-2
              border-[var(--surface)]
              bg-[var(--danger)]
              px-1
              text-[9px]
              font-bold
              leading-none
              text-white
              shadow-sm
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
              max-w-[calc(100vw-24px)]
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
                  justify-between
                  gap-4
                "
              >

                <div
                  className="
                    flex
                    items-center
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
                    <Bell
                      size={18}
                      strokeWidth={1.8}
                    />
                  </div>

                  <div>

                    <p
                      className="
                        text-sm
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      Pesanan Pending
                    </p>

                    <p
                      className="
                        mt-0.5
                        text-[10px]
                        font-medium
                        uppercase
                        tracking-[0.14em]
                        text-[var(--text-soft)]
                      "
                    >
                      Notification Center
                    </p>

                  </div>

                </div>


                {/* COUNT */}

                {count > 0 && (
                  <span
                    className="
                      rounded-full
                      bg-[var(--brand-primary-soft)]
                      px-2.5
                      py-1
                      text-[10px]
                      font-bold
                      text-[var(--brand-primary)]
                    "
                  >
                    {count} baru
                  </span>
                )}

              </div>


              {/* =================================================
                  DIVIDER
              ================================================= */}

              <div
                className="
                  my-4
                  h-px
                  bg-[var(--border-soft)]
                "
              />


              {/* =================================================
                  MESSAGE
              ================================================= */}

              <div
                className="
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-4
                  py-3.5
                "
              >

                <p
                  className="
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Kamu punya{" "}
                  <span
                    className="
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    {count}
                  </span>{" "}
                  notifikasi yang
                  belum dibaca.
                </p>

              </div>


              {/* =================================================
                  ACTION
              ================================================= */}

              <div
                className="
                  mt-4
                "
              >

                <Link
                  href={to}
                  className="
                    group/action
                    flex
                    items-center
                    justify-between
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-4
                    py-3
                    text-xs
                    font-semibold
                    text-[var(--brand-primary)]
                    transition-all
                    duration-200
                    hover:border-[var(--brand-primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >

                  <span>
                    Lihat semua notifikasi
                  </span>

                  <ChevronRight
                    size={15}
                    className="
                      transition-transform
                      duration-200
                      group-hover/action:translate-x-0.5
                    "
                  />

                </Link>

              </div>

            </div>

          </div>

        </>
      )}

    </div>
  );
}
