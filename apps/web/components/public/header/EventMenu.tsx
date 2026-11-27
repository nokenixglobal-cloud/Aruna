//================================================
// apps/web/components/public/header/EventMenu.tsx
//================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  Ticket,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import {
  useRouter,
  useParams,
} from "next/navigation";

import { createPortal } from "react-dom";

import BaseModal from "@/components/modals/BaseModal";

export default function EventMenu() {
  // =====================================================
  // STATE
  // =====================================================

  const [open, setOpen] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);

  const [showOrgModal, setShowOrgModal] =
    useState(false);

  const [isLoggedIn, setIsLoggedIn] =
    useState(false);

  const [userRoles, setUserRoles] =
    useState<string[]>([]);

  const [loadingAuth, setLoadingAuth] =
    useState(true);

  const [pos, setPos] =
    useState({
      top: 0,
      left: 0,
    });

  // =====================================================
  // REFS
  // =====================================================

  const triggerRef =
    useRef<HTMLDivElement>(null);

  const closeTimeout =
    useRef<NodeJS.Timeout | null>(null);

  // =====================================================
  // ROUTER
  // =====================================================

  const router =
    useRouter();

  const { slug } =
    useParams<{ slug: string }>();

  // =====================================================
  // MOUNT
  // =====================================================

  useEffect(() => {
    setMounted(true);

    return () => {
      if (closeTimeout.current) {
        clearTimeout(
          closeTimeout.current,
        );
      }
    };
  }, []);

  // =====================================================
  // AUTH CHECK
  // =====================================================

  useEffect(() => {
    let active = true;

    const checkUser =
      async () => {
        try {
          const res =
            await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}/auth/user/me`,
              {
                credentials:
                  "include",
              },
            );

          if (!res.ok) {
            throw new Error(
              "Unauthorized",
            );
          }

          const data =
            await res.json();

          if (!active) return;

          if (data?.user) {
            setIsLoggedIn(true);

            setUserRoles(
              Array.isArray(
                data.user.roles,
              )
                ? data.user.roles
                : [],
            );
          } else {
            setIsLoggedIn(false);
            setUserRoles([]);
          }
        } catch {
          if (!active) return;

          setIsLoggedIn(false);
          setUserRoles([]);
        } finally {
          if (active) {
            setLoadingAuth(false);
          }
        }
      };

    checkUser();

    return () => {
      active = false;
    };
  }, []);

  // =====================================================
  // POSITION
  // =====================================================

  useEffect(() => {
    if (
      !open ||
      !triggerRef.current
    ) {
      return;
    }

    const updatePosition =
      () => {
        if (
          !triggerRef.current
        ) {
          return;
        }

        const rect =
          triggerRef.current.getBoundingClientRect();

        setPos({
          top:
            rect.bottom + 10,
          left:
            rect.left,
        });
      };

    updatePosition();

    window.addEventListener(
      "resize",
      updatePosition,
    );

    window.addEventListener(
      "scroll",
      updatePosition,
      true,
    );

    return () => {
      window.removeEventListener(
        "resize",
        updatePosition,
      );

      window.removeEventListener(
        "scroll",
        updatePosition,
        true,
      );
    };
  }, [open]);

  // =====================================================
  // CLOSE MENU
  // =====================================================

  const scheduleClose =
    () => {
      if (
        closeTimeout.current
      ) {
        clearTimeout(
          closeTimeout.current,
        );
      }

      closeTimeout.current =
        setTimeout(
          () => {
            setOpen(false);
          },
          120,
        );
    };

  const cancelClose =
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
    };

  // =====================================================
  // NAVIGATION
  // =====================================================

  const go = (
    path: string,
  ) => {
    setOpen(false);
    router.push(path);
  };

  // =====================================================
  // ORGANIZER
  // =====================================================

  const handleOrganizerClick =
    () => {
      setOpen(false);

      if (loadingAuth) {
        return;
      }

      if (
        userRoles.includes(
          "event_organizer",
        )
      ) {
        router.push(
          "/dashboard/organizer",
        );

        return;
      }

      setShowOrgModal(true);
    };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      ref={triggerRef}
      className="relative z-50"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={
        scheduleClose
      }
    >

      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        type="button"
        className="
          group
          flex
          items-center
          gap-2
          rounded-xl
          px-3
          py-1.5
          text-sm
          font-semibold
          text-[var(--fg)]
          transition-all
          duration-200
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
        "
      >

        <CalendarDays
          size={16}
          className="
            shrink-0
            text-[var(--brand-primary)]
            transition-transform
            duration-200
            group-hover:scale-110
          "
        />

        <span>
          Event
        </span>

        <span
          className="
            text-xs
            text-[var(--text-muted)]
            transition-colors
            group-hover:text-[var(--brand-primary)]
          "
        >
          ▾
        </span>

      </button>


      {/* =================================================
          EVENT HUB PANEL
      ================================================= */}

      {mounted &&
        open &&
        createPortal(
          <div
            style={{
              top: pos.top,
              left: pos.left,
            }}
            className="
              fixed
              z-[999999]
            "
            onMouseEnter={
              cancelClose
            }
            onMouseLeave={
              scheduleClose
            }
          >

            <div
              className="
                w-[340px]
                overflow-hidden
                rounded-3xl
                border
                border-[var(--border-soft)]
                bg-[var(--card)]
                p-4
                text-[var(--fg)]
                shadow-2xl
                backdrop-blur-2xl
              "
            >

              {/* =================================================
                  HEADER
              ================================================= */}

              <div className="mb-4">

                <div
                  className="
                    flex
                    items-center
                    gap-2
                  "
                >

                  <div
                    className="
                      flex
                      h-8
                      w-8
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                    "
                  >
                    <CalendarDays
                      size={15}
                    />
                  </div>

                  <div
                    className="
                      text-sm
                      font-semibold
                      text-[var(--brand-primary)]
                    "
                  >
                    Ekosistem Event
                  </div>

                </div>

                <div
                  className="
                    mt-2
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  Ikut, jualan, atau kelola
                  event di satu tempat.
                </div>

              </div>


              {/* =================================================
                  MENU
              ================================================= */}

              <div className="space-y-3">

                {/* EVENT AKTIF */}

                <button
                  type="button"
                  onClick={() =>
                    go("/event")
                  }
                  className="
                    flex
                    w-full
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--brand-primary)]
                    bg-[var(--brand-primary-soft)]
                    p-3
                    text-left
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:shadow-md
                  "
                >

                  <div
                    className="
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary)]
                      text-[var(--primary-foreground)]
                    "
                  >
                    <Ticket
                      size={17}
                    />
                  </div>

                  <div>

                    <div
                      className="
                        text-sm
                        font-semibold
                        text-[var(--fg)]
                      "
                    >
                      Event Aktif Sekarang
                    </div>

                    <div
                      className="
                        mt-0.5
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      Lihat event yang
                      sedang berjalan
                    </div>

                  </div>

                </button>


                {/* ORGANIZER */}

                <button
                  type="button"
                  onClick={
                    handleOrganizerClick
                  }
                  className="
                    flex
                    w-full
                    items-center
                    gap-3
                    rounded-2xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    p-3
                    text-left
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:border-[var(--brand-primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >

                  <div
                    className="
                      flex
                      h-9
                      w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      bg-[var(--brand-primary-soft)]
                      text-[var(--brand-primary)]
                    "
                  >
                    <ShieldCheck
                      size={17}
                    />
                  </div>

                  <div>

                    <div
                      className="
                        text-sm
                        font-semibold
                      "
                    >
                      Jadi Organizer
                    </div>

                    <div
                      className="
                        mt-0.5
                        text-xs
                        text-[var(--text-soft)]
                      "
                    >
                      Ajukan & kelola
                      event Anda
                    </div>

                  </div>

                </button>


                {/* PRODUCT + VOUCHER */}

                <div
                  className="
                    grid
                    grid-cols-2
                    gap-3
                  "
                >

                  {/* PRODUCT */}

                  <button
                    type="button"
                    onClick={() =>
                      go(
                        `/event/${slug}/products`,
                      )
                    }
                    className="
                      flex
                      min-h-[76px]
                      items-center
                      gap-3
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      p-3
                      text-left
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-[var(--brand-primary)]
                      hover:bg-[var(--brand-primary-soft)]
                    "
                  >

                    <ShoppingBag
                      size={18}
                      className="
                        shrink-0
                        text-[var(--brand-primary)]
                      "
                    />

                    <span
                      className="
                        text-xs
                        font-semibold
                      "
                    >
                      Produk Event
                    </span>

                  </button>


                  {/* VOUCHER */}

                  <button
                    type="button"
                    onClick={() =>
                      go("/voucher")
                    }
                    className="
                      flex
                      min-h-[76px]
                      items-center
                      gap-3
                      rounded-2xl
                      border
                      border-[var(--border-soft)]
                      bg-[var(--surface)]
                      p-3
                      text-left
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-[var(--brand-primary)]
                      hover:bg-[var(--brand-primary-soft)]
                    "
                  >

                    <Ticket
                      size={18}
                      className="
                        shrink-0
                        text-[var(--brand-primary)]
                      "
                    />

                    <span
                      className="
                        text-xs
                        font-semibold
                      "
                    >
                      Kupon Event
                    </span>

                  </button>

                </div>

              </div>

            </div>

          </div>,

          document.body,
        )}


      {/* =================================================
          ORGANIZER MODAL
      ================================================= */}

      <BaseModal
        open={showOrgModal}
        onClose={() =>
          setShowOrgModal(false)
        }
        title="Jadi Organizer Resmi di Aruna"
      >

        <div className="space-y-5">

          <div
            className="
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
            "
          >

            <p
              className="
                text-sm
                leading-6
                text-[var(--text-soft)]
              "
            >
              Kelola event profesional
              dengan sistem tiket
              terintegrasi, manajemen tenant,
              dan dukungan penuh dari
              platform Aruna.
            </p>

          </div>


          <div
            className="
              flex
              gap-3
              pt-1
            "
          >

            {!isLoggedIn ? (
              <>

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      "/register",
                    )
                  }
                  className="
                    flex-1
                    rounded-xl
                    bg-[var(--primary)]
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-[var(--primary-foreground)]
                    shadow-sm
                    transition-all
                    hover:brightness-110
                    active:scale-[0.98]
                  "
                >
                  Daftarkan Akun
                </button>

                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      "/login",
                    )
                  }
                  className="
                    flex-1
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface)]
                    px-4
                    py-2.5
                    text-sm
                    font-semibold
                    text-[var(--fg)]
                    transition-all
                    hover:border-[var(--brand-primary)]
                    hover:bg-[var(--brand-primary-soft)]
                  "
                >
                  Login
                </button>

              </>
            ) : (

              <button
                type="button"
                onClick={() =>
                  router.push(
                    "/organizer-register",
                  )
                }
                className="
                  w-full
                  rounded-xl
                  bg-[var(--primary)]
                  px-4
                  py-2.5
                  text-sm
                  font-semibold
                  text-[var(--primary-foreground)]
                  shadow-sm
                  transition-all
                  hover:brightness-110
                  active:scale-[0.98]
                "
              >
                Daftar sebagai Organizer
              </button>

            )}

          </div>

        </div>

      </BaseModal>

    </div>
  );
}