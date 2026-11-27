//=======================================================
// apps/web/components/ui/header-icons/CartIconPublic.tsx
//=======================================================

"use client";

import Link from "next/link";
import {
  ShoppingCart,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

// =====================================================
// COMPONENT
// =====================================================

export default function CartHeaderAction({ href = "/buyer/cart" }: { href?: string }) {

  // ===================================================
  // STATE
  // ===================================================

  const [count, setCount] =
    useState(0);

  const [open, setOpen] =
    useState(false);

  const closeTimeout =
    useRef<NodeJS.Timeout | null>(
      null,
    );
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  // ===================================================
  // LOAD CART COUNT
  // ===================================================

  useEffect(() => {

    let mounted = true;

    const fetchCart =
      async () => {

        if (
          document.hidden
        ) {
          return;
        }

        try {
          const token = localStorage.getItem("user_token") || localStorage.getItem("access_token");

          const response =
            await fetch(
              `${API}/cart/pending-count`,
              {
                credentials:
                  "include",
                cache:
                  "no-store",
                headers: token
                  ? { Authorization: `Bearer ${token}` }
                  : {},
              },
            );

          if (
            !response.ok
          ) {
            throw new Error(
              "Failed to load cart count",
            );
          }

          const data =
            await response.json().catch(() => null);

          if (!mounted) {
            return;
          }

          setCount(
            Number(data?.count ?? 0),
          );

        } catch {

          if (mounted) {
            setCount(0);
          }

        }
      };

    fetchCart();

    const handleCartUpdated = () => void fetchCart();
    window.addEventListener("cart:updated", handleCartUpdated);

    const interval =
      setInterval(
        fetchCart,
        15000,
      );

    return () => {

      mounted = false;

      clearInterval(
        interval,
      );
      window.removeEventListener("cart:updated", handleCartUpdated);

    };

  }, []);

  // ===================================================
  // OPEN PREVIEW
  // ===================================================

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

  // ===================================================
  // CLOSE PREVIEW
  // ===================================================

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

  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div
      ref={containerRef}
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
          CART BUTTON
      ================================================= */}

      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="public-cart-preview"
        aria-label="Keranjang Belanja"

        className="
          group
          relative
          z-10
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

          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--brand-primary)]
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[var(--bg)]
        "
      >

        <ShoppingCart
          size={20}
          strokeWidth={2}
          className="
            transition-transform
            duration-200
            group-hover:scale-105
          "
        />

        {/* =================================================
            COUNT BADGE
        ================================================= */}

        {count > 0 && (

          <span
            className="
              absolute
              -right-0.5
              -top-0.5
              flex
              h-[18px]
              min-w-[18px]
              items-center
              justify-center
              rounded-full
              border
              border-[var(--surface)]
              bg-[var(--primary)]
              px-1
              text-[9px]
              font-bold
              leading-none
              text-[var(--primary-foreground)]
              shadow-sm
            "
          >
            {count > 99
              ? "99+"
              : count}
          </span>

        )}

      </button>


      {/* =================================================
          HOVER PREVIEW
      ================================================= */}

      {open && (

        <>

          {/* =================================================
              HOVER BRIDGE
          ================================================= */}

          <div
            id="public-cart-preview"
            className="
              absolute
              right-0
              top-full
              h-3
              w-[380px]
            "
            aria-hidden="true"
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
              sm:w-[380px]

              overflow-hidden
              rounded-2xl

              border
              border-[var(--border-soft)]

              bg-[var(--card)]

              text-[var(--fg)]

              shadow-[0_18px_60px_rgba(0,0,0,0.18)]

              backdrop-blur-2xl

              animate-in
              fade-in
              slide-in-from-top-1
              duration-150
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
                opacity-70
              "
            />


            <div className="p-5">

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

                <div>

                  <p
                    className="
                      text-sm
                      font-semibold
                      text-[var(--fg)]
                    "
                  >
                    Item Keranjang
                  </p>

                  <p
                    className="
                      mt-1
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Ada{" "}

                    <span
                      className="
                        font-semibold
                        text-[var(--brand-primary)]
                      "
                    >
                      {count}
                    </span>{" "}

                    item di keranjang Anda.
                  </p>

                </div>


                {/* =================================================
                    COUNT
                ================================================= */}

                <div
                  className="
                    flex
                    h-9
                    min-w-9
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--brand-primary-soft)]
                    bg-[var(--brand-primary-soft)]
                    px-2
                    text-xs
                    font-bold
                    text-[var(--brand-primary)]
                  "
                >
                  {count > 99
                    ? "99+"
                    : count}
                </div>

              </div>


              {/* =================================================
                  STATUS
              ================================================= */}

              <div
                className="
                  mt-4
                  flex
                  items-center
                  gap-3
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-3
                "
              >

                <span
                  className="
                    h-2
                    w-2
                    shrink-0
                    rounded-full
                    bg-[var(--success)]
                    shadow-[0_0_10px_var(--success)]
                  "
                />

                <span
                  className="
                    text-[11px]
                    font-medium
                    text-[var(--text-soft)]
                  "
                >
                  Keranjang Anda
                  diperbarui otomatis.
                </span>

              </div>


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
                  onClick={() => setOpen(false)}

                  className="
                    group
                    flex
                    w-full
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

                    focus:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[var(--primary)]
                    focus-visible:ring-offset-2
                    focus-visible:ring-offset-[var(--card)]
                  "
                >

                  Buka Keranjang

                  <span
                    className="
                      transition-transform
                      duration-200
                      group-hover:translate-x-0.5
                    "
                  >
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
