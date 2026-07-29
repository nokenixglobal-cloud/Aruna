//==================================================
// D:\aruna\apps\web\components\modals\BaseModal.tsx
//==================================================

"use client";

import React, { useEffect, useCallback } from "react";
import clsx from "clsx";
import { X } from "lucide-react";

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
  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnEsc) {
        onClose();
      }
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (!open) return;

    document.addEventListener("keydown", handleEsc);

    if (scroll === "modal") {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, scroll, handleEsc]);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
    } else {
      document.body.style.pointerEvents = "auto";
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.pointerEvents = "";
    };
  }, [open]);
    
  if (!open) return null;

  const sizeClass: Record<BaseModalSize, string> = {
    xs: "max-w-sm",
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pointer-events-auto"
      role={role}
      aria-modal="true"
      key={open ? "open" : "closed"} // 🔥 paksa remount
    >
      {/* OVERLAY */}
      <div
        className="
          absolute inset-0
          bg-black/40 dark:bg-black/60
          backdrop-blur-xl
          transition-opacity
        "
        onClick={closeOnOverlay ? onClose : undefined}
      />

      {/* MODAL */}
      <div
        className={clsx(
          `
          relative z-10 w-full mx-4 mt-32 md:mt-36
          rounded-2xl
          bg-white/80 dark:bg-zinc-900/80
          backdrop-blur-2xl

          border border-slate-200/40 dark:border-white/10

          shadow-[0_20px_60px_rgba(0,0,0,0.18)]
          dark:shadow-[0_25px_80px_rgba(0,0,0,0.65)]

          flex flex-col
          transition-all duration-300

          before:absolute before:inset-0 before:rounded-2xl
          before:bg-gradient-to-b before:from-white/40 before:to-transparent
          dark:before:from-white/5
          before:pointer-events-none
          `,
          sizeClass[size],
          scroll === "modal" && "max-h-[85vh] overflow-hidden",
          className
        )}
      >
        {/* HEADER */}
        {(title || icon) && (
          <div
            className={clsx(
              `
              sticky top-0 z-20
              px-6 py-4
              flex items-start gap-4
              border-b border-slate-200/60 dark:border-white/10
              bg-white/80 dark:bg-zinc-900/80
              backdrop-blur-xl
              rounded-t-2xl
              `,
              headerClassName
            )}
          >
            {icon && (
              <div className="mt-0.5 text-teal-600 dark:text-teal-400">
                {icon}
              </div>
            )}

            <div className="flex-1">
              {title && (
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>

            <button
              onClick={onClose}
              className="
                p-1.5 rounded-lg
                hover:bg-slate-200/60 dark:hover:bg-white/10
                transition-colors
              "
              aria-label="Close modal"
            >
              <X size={18} className="text-slate-600 dark:text-slate-300" />
            </button>
          </div>
        )}

        {/* BODY */}
        <div
          className={clsx(
            "px-6 py-5",
            scroll === "modal" && "overflow-y-auto",
            bodyClassName
          )}
        >
          {children}
        </div>

        {/* FOOTER */}
        {footer && (
          <div
            className={clsx(
              `
              sticky bottom-0 z-20
              px-6 py-4
              border-t border-slate-200/60 dark:border-white/10
              bg-white/80 dark:bg-zinc-900/80
              backdrop-blur-xl
              flex justify-end gap-2
              rounded-b-2xl
              `,
              footerClassName
            )}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}