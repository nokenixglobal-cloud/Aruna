//===============================
// apps\web\components\Drawer.tsx
//===============================

"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { lockBodyScroll } from "@/lib/body-scroll-lock";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showClose?: boolean;
  closeOnOverlayClick?: boolean;
  closeOnEscape?: boolean;
  className?: string;
  contentClassName?: string;
  footerClassName?: string;
}

const SIZE_CLASS = {
  sm: "w-[360px] max-w-[92vw]",
  md: "w-[440px] max-w-[94vw]",
  lg: "w-[520px] max-w-[95vw]",
  xl: "w-[640px] max-w-[96vw]",
};

export default function Drawer({
  open,
  onClose,
  children,
  title,
  description,
  footer,
  size = "lg",
  showClose = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  className = "",
  contentClassName = "",
  footerClassName = "",
}: DrawerProps) {
  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const [mounted, setMounted] =
    useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // ==========================================================
  // ESC
  // ==========================================================

  useEffect(() => {
    if (!open || !closeOnEscape) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [
    open,
    closeOnEscape,
    onClose,
  ]);

  // ==========================================================
  // LOCK BODY
  // ==========================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    return lockBodyScroll();
  }, [open]);

  // ==========================================================
  // AUTO FOCUS
  // ==========================================================

  useEffect(() => {
    if (!open || !showClose) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 100);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    open,
    showClose,
  ]);

  // ==========================================================
  // CLOSED / SSR
  // ==========================================================

  if (!mounted || !open) {
    return null;
  }

  // ==========================================================
  // DRAWER UI
  // ==========================================================

  const drawer = (
    <div
      className="
        fixed
        inset-0
        z-[1000]
        flex
        justify-end
      "
      role="dialog"
      aria-modal="true"
      aria-label={
        title || "Drawer"
      }
    >
      {/* ====================================================
          OVERLAY
      ==================================================== */}

      <button
        type="button"
        aria-label="Tutup drawer"
        onClick={() => {
          if (closeOnOverlayClick) {
            onClose();
          }
        }}
        className="
          fixed
          inset-0
          z-0
          cursor-default
          bg-black/45
          backdrop-blur-[3px]
        "
      />

      {/* ====================================================
          PANEL
      ==================================================== */}

      <aside
        className={`
          fixed
          right-0
          top-0
          z-[1001]
          flex
          h-screen
          max-h-screen
          flex-col
          overflow-hidden
          bg-[var(--surface)]
          text-[var(--fg)]
          border-l
          border-[var(--border-soft)]
          rounded-l-[12px]
          shadow-[-24px_0_70px_rgba(0,0,0,0.16)]
          ${SIZE_CLASS[size]}
          ${className}
        `}
      >
        {/* TOP ACCENT */}

        <div
          className="
            pointer-events-none
            absolute
            left-0
            right-0
            top-0
            z-20
            h-px
            opacity-70
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                var(--secondary),
                transparent
              )
            `,
          }}
        />

        {/* HEADER */}

        {(title ||
          description ||
          showClose) && (
          <div
            className="
              relative
              shrink-0
              border-b
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-5
              py-5
              sm:px-6
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-10
                -top-14
                h-32
                w-32
                rounded-full
                opacity-10
                blur-3xl
              "
              style={{
                background:
                  "var(--primary)",
              }}
            />

            <div
              className="
                relative
                flex
                items-start
                justify-between
                gap-4
              "
            >
              <div className="min-w-0">
                {title && (
                  <h2
                    className="
                      truncate
                      text-lg
                      font-bold
                      tracking-tight
                      text-[var(--fg)]
                    "
                  >
                    {title}
                  </h2>
                )}

                {description && (
                  <p
                    className="
                      mt-1
                      max-w-xl
                      text-xs
                      leading-5
                      text-[var(--text-muted)]
                    "
                  >
                    {description}
                  </p>
                )}
              </div>

              {showClose && (
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="
                    group
                    inline-flex
                    h-9
                    w-9
                    shrink-0
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-[var(--border-soft)]
                    bg-[var(--surface-soft)]
                    text-[var(--text-soft)]
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:border-[var(--primary)]
                    hover:bg-[var(--brand-primary-soft)]
                    hover:text-[var(--primary)]
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[var(--primary)]
                  "
                >
                  <X
                    size={17}
                    strokeWidth={2}
                    className="
                      transition-transform
                      duration-200
                      group-hover:rotate-90
                    "
                  />
                </button>
              )}
            </div>
          </div>
        )}

        {/* CONTENT */}

        <div
          className={`
            min-h-0
            flex-1
            overflow-y-auto
            overflow-x-hidden
            bg-[var(--surface)]
            px-5
            pb-6
            pt-5
            sm:px-6
            ${contentClassName}
          `}
        >
          {children}
        </div>

        {/* FOOTER */}

        {footer && (
          <div
            className={`
              relative
              z-10
              shrink-0
              border-t
              border-[var(--border-soft)]
              bg-[var(--surface)]
              px-5
              py-4
              sm:px-6
              ${footerClassName}
            `}
          >
            {footer}
          </div>
        )}
      </aside>
    </div>
  );

  // ==========================================================
  // PORTAL → DOCUMENT BODY
  // ==========================================================

  return createPortal(
    drawer,
    document.body,
  );
}
