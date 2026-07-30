//================================================
// apps\web\components\ui\buttons\ActionButton.tsx
//================================================

"use client";

import React, {
  ReactNode,
  forwardRef,
  useEffect,
  useRef,
} from "react";
import clsx from "clsx";
import { LucideIcon, Loader2 } from "lucide-react";

/* =========================================================
   TYPES
========================================================= */
type ActionButtonProps = {
  label?: string;
  icon?: LucideIcon | ReactNode;
  children?: ReactNode;

  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;

  /* 🔥 FILE PICKER SUPPORT */
  asFilePicker?: boolean;
  accept?: string;
  onFileSelect?: (file: File) => void;

  type?: "button" | "submit" | "reset";
  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "destructive";
  size?: "xs" | "sm" | "md" | "lg" | "xl";

  disabled?: boolean;
  loading?: boolean;

  className?: string;
  fullWidth?: boolean;
  full?: boolean;
  href?: string;

  isOpen?: boolean;
  onClickOutside?: () => void;

  title?: string;
};

/* =========================================================
   COMPONENT
========================================================= */
const ActionButton = forwardRef<
  HTMLButtonElement,
  ActionButtonProps
>(
  (
    {
      label,
      icon: Icon,
      children,
      onClick,

      /* 🔥 NEW */
      asFilePicker = false,
      accept = "*",
      onFileSelect,

      type = "button",
      variant = "primary",
      size = "md",
      disabled = false,
      loading = false,
      className,
      isOpen,
      onClickOutside,
      title,
    },
    ref,
  ) => {
    const localRef = useRef<HTMLButtonElement>(null);
    const buttonRef =
      (ref as React.RefObject<HTMLButtonElement>) ??
      localRef;

    /* ================= CLICK OUTSIDE ================= */
    useEffect(() => {
      if (!isOpen || !onClickOutside) return;

      const handleClick = (e: MouseEvent) => {
        if (
          buttonRef.current &&
          !buttonRef.current.contains(e.target as Node)
        ) {
          onClickOutside();
        }
      };

      document.addEventListener("mousedown", handleClick);
      return () =>
        document.removeEventListener(
          "mousedown",
          handleClick,
        );
    }, [isOpen, onClickOutside, buttonRef]);

    const isDisabled = disabled || loading;

    const iconSize =
      size === "xs" ? 14 :
      size === "sm" ? 16 :
      size === "md" ? 18 :
      size === "lg" ? 20 : 22;

    /* ================= CLICK HANDLER ================= */
    const handleClick = (
      e: React.MouseEvent<HTMLButtonElement>
    ) => {
      if (isDisabled) return;

      /* 🔥 FILE PICKER MODE */
      if (asFilePicker) {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = accept;

        input.onchange = (ev: any) => {
          const file = ev.target.files?.[0];
          if (file && onFileSelect) {
            onFileSelect(file);
          }
        };

        input.click();
        return;
      }

      if (onClick) onClick(e);
    };

    return (
      <button
        ref={buttonRef}
        type={type}
        title={title}
        onClick={handleClick}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        className={clsx(
          `
          inline-flex items-center justify-center gap-2
          font-semibold whitespace-nowrap
          transition-all duration-200 ease-out
          focus:outline-none focus:ring-2 focus:ring-offset-2
          ring-offset-white dark:ring-offset-gray-900
          disabled:opacity-50 disabled:cursor-not-allowed
          `,

          /* SIZE */
          size === "xs" && "px-2 py-1.5 text-xs rounded-md",
          size === "sm" && "px-3 py-2 text-xs rounded-lg",
          size === "md" && "px-4 py-2.5 text-sm rounded-xl",
          size === "lg" && "px-5 py-3 text-base rounded-2xl",
          size === "xl" && "px-6 py-3.5 text-lg rounded-3xl",

          /* VARIANT */
          variant === "primary" &&
            `bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-hover)]`,

          variant === "secondary" &&
            `bg-[var(--surface-soft)] text-[var(--fg)] border border-[var(--border-soft)]`,

          variant === "outline" &&
            `bg-transparent border border-[var(--border-soft)]`,

          variant === "ghost" &&
            `bg-transparent hover:bg-[var(--brand-primary-soft)]`,

          (variant === "danger" ||
            variant === "destructive") &&
            `text-red-600 hover:bg-red-50`,

          className,
        )}
      >
        {/* LOADING */}
        {loading && (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        )}

        {/* ICON */}
        {!loading &&
          Icon &&
          (React.isValidElement(Icon) ? (
            <span className="shrink-0">{Icon}</span>
          ) : (
            React.createElement(Icon as LucideIcon, {
              size: iconSize,
              className: "shrink-0",
            })
          ))}

        {/* LABEL */}
        {children ?? label}
      </button>
    );
  },
);

ActionButton.displayName = "ActionButton";
export default ActionButton;