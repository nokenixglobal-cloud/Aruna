"use client";

//=========================================
// apps/web/components/modals/BaseModal.tsx
//=========================================

import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { X } from "lucide-react";
import { lockBodyScroll } from "@/lib/body-scroll-lock";

// =====================================================
// TYPES
// =====================================================

export type BaseModalSize = "xs" | "sm" | "md" | "lg" | "xl";
export type BaseModalScroll = "page" | "modal";

type BaseModalProps = {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: BaseModalSize;
  scroll?: BaseModalScroll;
  closeOnOverlay?: boolean;
  closeOnEsc?: boolean;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  footerClassName?: string;
  role?: "dialog" | "alertdialog";
};

// =====================================================
// COMPONENT
// =====================================================

export default function BaseModal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  size = "md",
  scroll = "page",
  closeOnOverlay = true,
  closeOnEsc = true,
  className,
  headerClassName,
  bodyClassName,
  footerClassName,
  role = "dialog",
}: BaseModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleEsc = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Escape" && closeOnEsc) onClose();
    },
    [closeOnEsc, onClose],
  );

  useEffect(() => {
    if (!open) return;

    document.addEventListener("keydown", handleEsc);

    const unlockBodyScroll = lockBodyScroll();

    return () => {
      document.removeEventListener("keydown", handleEsc);
      unlockBodyScroll();
    };
  }, [open, handleEsc]);

  if (!mounted || !open) return null;

  const sizeClass: Record<BaseModalSize, string> = {
    xs: "max-w-sm",
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  const isScrollable = scroll === "modal";

  const modal = (
    <div
      className={clsx(
        "fixed inset-0 z-[9999] isolate",
        "flex items-start justify-center",
        "px-4 py-6 sm:py-8 md:py-10",
        isScrollable
          ? "overflow-y-auto overscroll-contain"
          : "overflow-hidden",
      )}
      role={role}
      aria-modal="true"
    >
      {/* BACKDROP */}

      <div
        className="
          fixed inset-0 z-0
          bg-black/45
          backdrop-blur-md
        "
        aria-hidden="true"
        onClick={closeOnOverlay ? onClose : undefined}
      />

      {/* MODAL */}

      <div
        className={clsx(
          `
            relative z-10 my-auto w-full
            overflow-hidden rounded-[24px]
            border border-[var(--border-soft)]
            bg-[var(--card)] text-[var(--fg)]
            shadow-[0_30px_100px_rgba(0,0,0,0.22)]
            ring-1 ring-black/[0.03]
            dark:shadow-[0_30px_100px_rgba(0,0,0,0.55)]
            dark:ring-white/[0.04]
            backdrop-blur-2xl
            transition-all duration-200
          `,
          sizeClass[size],
          className,
        )}
      >
        {/* TOP ACCENT */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-x-8 top-0 z-20 h-px
            bg-gradient-to-r
            from-transparent
            via-[var(--brand-primary)]
            to-transparent
            opacity-60
          "
        />

        {/* AMBIENT LIGHT */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute -right-24 -top-24 z-0
            h-56 w-56 rounded-full
            bg-[var(--brand-primary)]
            opacity-[0.045] blur-3xl
          "
        />

        {/* HEADER */}

        {(title || icon) && (
          <div
            className={clsx(
              `
                relative z-10 flex items-start gap-3
                border-b border-[var(--border-soft)]
                bg-[var(--card)]/95
                px-5 py-4
                backdrop-blur-xl
              `,
              headerClassName,
            )}
          >
            {icon && (
              <div
                className="
                  flex h-9 w-9 shrink-0 items-center justify-center
                  rounded-xl border border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                {icon}
              </div>
            )}

            <div className="min-w-0 flex-1 pt-0.5">
              {title && (
                <h3
                  className="
                    text-[15px] font-semibold leading-5
                    tracking-[-0.01em] text-[var(--fg)]
                  "
                >
                  {title}
                </h3>
              )}

              {subtitle && (
                <p
                  className="
                    mt-1 max-w-2xl text-xs leading-5
                    text-[var(--text-soft)]
                  "
                >
                  {subtitle}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="
                flex h-8 w-8 shrink-0 items-center justify-center
                rounded-lg text-[var(--text-soft)]
                transition-all duration-150
                hover:bg-[var(--surface-soft)]
                hover:text-[var(--fg)]
                focus:outline-none
                focus:ring-2 focus:ring-[var(--brand-primary)]/20
                active:scale-95
              "
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* BODY */}

        <div
          className={clsx(
            `
              relative z-10 px-5 py-5
              text-[var(--fg)]
            `,
            bodyClassName,
          )}
        >
          {children}
        </div>

        {/* FOOTER */}

        {footer && (
          <div
            className={clsx(
              `
                relative z-10 flex items-center justify-end gap-2
                border-t border-[var(--border-soft)]
                bg-[var(--card)]/95
                px-5 py-3.5
                backdrop-blur-xl
              `,
              footerClassName,
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
