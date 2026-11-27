//================================================== 
// apps\web\components\ui\forms\SegmentedControl.tsx
//==================================================

"use client";

import * as React from "react";
import clsx from "clsx";

/* =====================================================
   OPTION
===================================================== */

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

/* =====================================================
   PROPS
===================================================== */

interface SegmentedControlProps<
  T extends string = string
> {
  options: SegmentedOption<T>[];
  value?: T;
  onChange?: (value: T) => void;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  size?: "sm" | "md";
}

/* =====================================================
   COMPONENT
===================================================== */

export default function SegmentedControl<
  T extends string = string
>({
  options,
  value,
  onChange,
  disabled,
  className,
  ariaLabel,
  size = "md",
}: SegmentedControlProps<T>) {

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={clsx(
        `
          flex
          w-full
          items-stretch
          ${size === "sm" ? "gap-1 rounded-xl" : "gap-1.5 rounded-2xl"}
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]/80
          ${size === "sm" ? "p-1" : "p-1.5"}
          shadow-inner
          shadow-black/[0.025]
          backdrop-blur-sm
        `,
        className,
      )}
    >

      {options.map((option) => {

        const active =
          value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={
              disabled ||
              option.disabled
            }
            onClick={() =>
              onChange?.(
                option.value
              )
            }
            className={clsx(
              `
                relative
                flex-1
                inline-flex
                min-w-0
                ${size === "sm" ? "min-h-8 gap-1.5 rounded-lg px-2.5 py-1 text-xs" : "min-h-10 gap-2 rounded-xl px-3 py-2 text-sm"}
                items-center
                justify-center
                border
                border-transparent
                font-semibold
                leading-5
                transition-[background-color,color,border-color,box-shadow,transform]
                duration-200
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--brand-primary)]/35
                focus-visible:ring-offset-2
                focus-visible:ring-offset-[var(--surface-soft)]
                active:scale-[0.985]
                disabled:cursor-not-allowed
                disabled:opacity-45
              `,
              active
                ? `
                    border-[var(--brand-primary)]/15
                    bg-gradient-to-br
                    from-[var(--card)]
                    to-[var(--brand-primary-soft)]
                    text-[var(--brand-primary)]
                    shadow-[0_3px_10px_rgba(15,23,42,0.08)]
                    ring-1
                    ring-inset
                    ring-[var(--brand-primary)]/10
                  `
                : `
                    text-[var(--text-soft)]
                    hover:border-[var(--border-soft)]
                    hover:bg-[var(--card)]/65
                    hover:text-[var(--fg)]
                  `,
            )}
          >
            {option.icon && (
              <span
                aria-hidden="true"
                className={clsx(
                  "inline-flex shrink-0 items-center justify-center transition-colors",
                  active ? "text-[var(--brand-primary)]" : "text-[var(--text-soft)]",
                )}
              >
                {option.icon}
              </span>
            )}
            <span className="min-w-0 truncate">{option.label}</span>
            <span
              aria-hidden="true"
              className={clsx(
                "absolute inset-x-4 -bottom-[1px] h-[2px] rounded-full transition-opacity",
                active ? "bg-[var(--brand-primary)] opacity-80" : "opacity-0",
              )}
            />
          </button>
        );
      })}

    </div>
  );
}
