//================================================
// apps/web/components/ui/buttons/ActionButton.tsx
//================================================

"use client";

import React, {
  ReactNode,
  forwardRef,
  useEffect,
  useRef,
} from "react";
import clsx from "clsx";
import {
  LucideIcon,
  Loader2,
} from "lucide-react";

/* =========================================================
   TYPES
========================================================= */

type ActionButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "disabled"
> & {
  label?: string;

  icon?: LucideIcon | ReactNode;

  children?: ReactNode;

  onClick?: (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => void;

  /* =======================================================
     FILE PICKER
  ======================================================= */

  asFilePicker?: boolean;

  accept?: string;

  onFileSelect?: (
    file: File,
  ) => void;

  /* =======================================================
     BUTTON
  ======================================================= */

  type?: "button" | "submit" | "reset";

  variant?:
    | "primary"
    | "secondary"
    | "outline"
    | "ghost"
    | "danger"
    | "destructive";

  size?:
    | "xs"
    | "sm"
    | "md"
    | "lg"
    | "xl";

  disabled?: boolean;

  loading?: boolean;

  className?: string;

  fullWidth?: boolean;

  full?: boolean;

  href?: string;

  /* =======================================================
     CLICK OUTSIDE
  ======================================================= */

  isOpen?: boolean;

  onClickOutside?: () => void;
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

      /* FILE PICKER */

      asFilePicker = false,

      accept = "*",

      onFileSelect,

      /* BUTTON */

      type = "button",

      variant = "primary",

      size = "md",

      disabled = false,

      loading = false,

      className,

      fullWidth = false,

      full = false,

      href: _href,

      /* CLICK OUTSIDE */

      isOpen,

      onClickOutside,

      /* NATIVE BUTTON ATTRIBUTES */

      ...buttonProps
    },

    ref,
  ) => {

    /* =====================================================
       REF
    ===================================================== */

    const localRef =
      useRef<HTMLButtonElement>(
        null,
      );

    const buttonRef =
      ref ??
      localRef;

    /* =====================================================
       CLICK OUTSIDE
    ===================================================== */

    useEffect(() => {

      if (
        !isOpen ||
        !onClickOutside
      ) {
        return;
      }

      const handleClick =
        (event: MouseEvent) => {

          const target =
            event.target as Node;

          const current =
            typeof buttonRef === "object" &&
            buttonRef?.current;

          if (
            current &&
            !current.contains(target)
          ) {
            onClickOutside();
          }
        };

      document.addEventListener(
        "mousedown",
        handleClick,
      );

      return () => {
        document.removeEventListener(
          "mousedown",
          handleClick,
        );
      };

    }, [
      isOpen,
      onClickOutside,
      buttonRef,
    ]);

    /* =====================================================
       DISABLED STATE
    ===================================================== */

    const isDisabled =
      disabled || loading;

    /* =====================================================
       ICON SIZE
    ===================================================== */

    const iconSize =
      size === "xs"
        ? 14
        : size === "sm"
          ? 16
          : size === "md"
            ? 18
            : size === "lg"
              ? 20
              : 22;

    /* =====================================================
       CLICK HANDLER
    ===================================================== */

    const handleClick = (
      event: React.MouseEvent<HTMLButtonElement>,
    ) => {

      if (isDisabled) {
        return;
      }

      /* ===================================================
         FILE PICKER MODE
      =================================================== */

      if (asFilePicker) {

        const input =
          document.createElement(
            "input",
          );

        input.type = "file";

        input.accept = accept;

        input.onchange =
          (changeEvent) => {

            const target =
              changeEvent.target as HTMLInputElement;

            const file =
              target.files?.[0];

            if (
              file &&
              onFileSelect
            ) {
              onFileSelect(file);
            }
          };

        input.click();

        return;
      }

      /* ===================================================
         NORMAL CLICK
      =================================================== */

      onClick?.(event);
    };

    /* =====================================================
       RENDER
    ===================================================== */

    return (
      <button
        ref={buttonRef}

        type={type}

        onClick={handleClick}

        disabled={isDisabled}

        aria-disabled={isDisabled}

        className={clsx(

          /* =================================================
             BASE
          ================================================= */

          `
            inline-flex
            items-center
            justify-center
            gap-2
            whitespace-nowrap
            font-semibold
            transition-all
            duration-200
            ease-out

            focus:outline-none
            focus:ring-2
            focus:ring-[var(--brand-primary)]
            focus:ring-offset-2
            focus:ring-offset-[var(--bg)]

            disabled:cursor-not-allowed
            disabled:opacity-50

            active:scale-[0.98]
          `,

          /* =================================================
             WIDTH
          ================================================= */

          (fullWidth || full) &&
            "w-full",

          /* =================================================
             SIZE
          ================================================= */

          size === "xs" &&
            `
              min-h-8
              rounded-md
              px-2
              py-1.5
              text-xs
            `,

          size === "sm" &&
            `
              min-h-9
              rounded-lg
              px-3
              py-2
              text-xs
            `,

          size === "md" &&
            `
              min-h-10
              rounded-xl
              px-4
              py-2.5
              text-sm
            `,

          size === "lg" &&
            `
              min-h-11
              rounded-2xl
              px-5
              py-3
              text-base
            `,

          size === "xl" &&
            `
              min-h-12
              rounded-3xl
              px-6
              py-3.5
              text-lg
            `,

          /* =================================================
             PRIMARY
          ================================================= */

          variant === "primary" &&
            `
              border
              border-transparent

              bg-[var(--brand-primary)]
              text-[var(--primary-foreground)]

              shadow-sm

              hover:bg-[var(--brand-primary-hover)]

              hover:shadow-md

              focus:ring-[var(--brand-primary)]

              disabled:hover:bg-[var(--brand-primary)]
            `,

          /* =================================================
             SECONDARY
          ================================================= */

          variant === "secondary" &&
            `
              border
              border-[var(--border-soft)]

              bg-[var(--surface-soft)]
              text-[var(--fg)]

              hover:border-[var(--brand-primary)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            `,

          /* =================================================
             OUTLINE
          ================================================= */

          variant === "outline" &&
            `
              border
              border-[var(--border-soft)]

              bg-transparent
              text-[var(--fg)]

              hover:border-[var(--brand-primary)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            `,

          /* =================================================
             GHOST
          ================================================= */

          variant === "ghost" &&
            `
              border
              border-transparent

              bg-transparent
              text-[var(--fg)]

              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            `,

          /* =================================================
             DANGER
          ================================================= */

          variant === "danger" &&
            `
              border
              border-[var(--danger)]/30

              bg-[var(--danger)]/5
              text-[var(--danger)]

              hover:border-[var(--danger)]/50
              hover:bg-[var(--danger)]/10

              focus:ring-[var(--danger)]
            `,

          /* =================================================
             DESTRUCTIVE
          ================================================= */

          variant === "destructive" &&
            `
              border
              border-[var(--danger)]

              bg-[var(--danger)]
              text-white

              shadow-sm

              hover:brightness-110
              hover:shadow-md

              focus:ring-[var(--danger)]

              disabled:hover:bg-[var(--danger)]
            `,

          /* =================================================
             CUSTOM
          ================================================= */

          className,
        )}

        /*
         * Semua native HTML button props seperti:
         *
         * style
         * aria-label
         * aria-describedby
         * data-*
         * name
         * value
         * form
         * tabIndex
         *
         * diteruskan melalui ...buttonProps.
         */
        {...buttonProps}
      >

        {/* ===================================================
            LOADING
        =================================================== */}

        {loading && (
          <Loader2
            size={iconSize}
            className="
              shrink-0
              animate-spin
            "
            aria-hidden="true"
          />
        )}

        {/* ===================================================
            ICON
        =================================================== */}

        {!loading &&
          Icon &&
          (
            React.isValidElement(
              Icon,
            ) ? (

              <span
                className="
                  shrink-0
                "
              >
                {Icon}
              </span>

            ) : (

              React.createElement(
                Icon as LucideIcon,
                {
                  size: iconSize,
                  className:
                    "shrink-0",
                  "aria-hidden":
                    true,
                },
              )

            )
          )}

        {/* ===================================================
            LABEL / CHILDREN
        =================================================== */}

        {children ?? label}

      </button>
    );
  },
);

ActionButton.displayName = "ActionButton"; 
export type { ActionButtonProps }; 
export default ActionButton;