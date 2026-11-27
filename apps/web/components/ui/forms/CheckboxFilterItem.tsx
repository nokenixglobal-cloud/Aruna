//====================================================
// apps/web/components/ui/forms/CheckboxFilterItem.tsx
//====================================================

"use client";

import clsx from "clsx";
import { Check, Minus } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";

// ====================================================
// TYPES
// ====================================================

interface CheckboxFilterItemProps {
  id?: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;

  checked: boolean;
  onChange: (checked: boolean) => void;

  indeterminate?: boolean;

  disabled?: boolean;
  error?: string;

  size?: "sm" | "md";
  variant?: "default" | "card" | "soft";
  fullWidth?: boolean;

  badge?: {
    label: string;
    tone?:
      | "success"
      | "warning"
      | "danger"
      | "info"
      | "neutral";
  };
}

// ====================================================
// COMPONENT
// ====================================================

export default function CheckboxFilterItem({
  id,
  label,
  description,
  icon,
  checked,
  onChange,
  indeterminate = false,
  disabled = false,
  error,
  size = "md",
  variant = "default",
  fullWidth = false,
  badge,
}: CheckboxFilterItemProps) {

  // ==================================================
  // REF
  // ==================================================

  const checkboxRef =
    useRef<HTMLInputElement>(null);
    
  const generatedId = useId();
  const checkboxId = id || generatedId;
  // ==================================================
  // INDETERMINATE
  // ==================================================

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate =
        indeterminate;
    }
  }, [indeterminate]);

  // ==================================================
  // BADGE COLORS
  // ==================================================

  const toneMap = {
    success: `
      bg-[color-mix(in_srgb,var(--success)_14%,transparent)]
      text-[var(--success)]
      border-[color-mix(in_srgb,var(--success)_25%,transparent)]
    `,

    warning: `
      bg-[color-mix(in_srgb,var(--warning)_14%,transparent)]
      text-[var(--warning)]
      border-[color-mix(in_srgb,var(--warning)_25%,transparent)]
    `,

    danger: `
      bg-[color-mix(in_srgb,var(--danger)_14%,transparent)]
      text-[var(--danger)]
      border-[color-mix(in_srgb,var(--danger)_25%,transparent)]
    `,

    info: `
      bg-[color-mix(in_srgb,var(--info)_14%,transparent)]
      text-[var(--info)]
      border-[color-mix(in_srgb,var(--info)_25%,transparent)]
    `,

    neutral: `
      bg-[var(--surface-soft)]
      text-[var(--text-soft)]
      border-[var(--border-soft)]
    `,
  };

  // ==================================================
  // SIZE
  // ==================================================

  const sizeMap = {
    sm: {
      container: "px-3 py-2",
      text: "text-sm",
      checkbox: "h-4 w-4",
    },

    md: {
      container: "px-4 py-3",
      text: "text-sm",
      checkbox: "h-5 w-5",
    },
  };

  // ==================================================
  // VARIANT
  // ==================================================

  const variantMap = {
    default: "",

    soft: checked
      ? `
        bg-[var(--brand-primary-soft)]
      `
      : `
        hover:bg-[var(--surface-soft)]
      `,

    card: clsx(
      `
        rounded-xl
        border
        transition-all
        duration-200
      `,

      checked
        ? `
          border-[var(--brand-primary)]
          bg-[var(--brand-primary-soft)]
          shadow-sm
        `
        : `
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          opacity-80
          hover:border-[var(--brand-primary-hover)]
          hover:opacity-100
        `,
    ),
  };

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div
      className={clsx(
        fullWidth && "w-full",
        "space-y-1",
      )}
    >

      {/* ================================================
          CHECKBOX ROW
      ================================================= */}

      <label
        htmlFor={checkboxId}
        className={clsx(
          `
            flex
            items-start
            gap-3
            select-none
            rounded-xl
            transition-all
            duration-200
          `,

          sizeMap[size].container,

          variantMap[variant],

          disabled
            ? `
              cursor-not-allowed
              opacity-50
            `
            : `
              cursor-pointer
            `,
        )}
      >

        {/* ==============================================
            CHECKBOX
        ================================================ */}

        <div
          className={clsx(
            sizeMap[size].checkbox,
            `
              relative
              mt-1
              shrink-0
            `,
          )}
        >
          <input
            id={checkboxId}
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            onChange={(event) => {
              onChange(event.target.checked);
            }}
            className="
              absolute
              inset-0
              z-10
              m-0
              h-full
              w-full
              cursor-pointer
              appearance-none
              rounded-md
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]
              transition-all
              duration-200

              checked:border-[var(--brand-primary)]
              checked:bg-[var(--brand-primary)]

              focus:outline-none
              focus:ring-2
              focus:ring-[var(--brand-primary-soft)]

              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          />

          {indeterminate ? (
            <Minus
              size={14}
              strokeWidth={3}
              className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-[var(--brand-primary)]"
            />
          ) : (
            <Check
              size={14}
              strokeWidth={3}
              className={clsx(
                `
                  pointer-events-none
                  absolute
                  left-1/2
                  top-1/2
                  z-20
                  -translate-x-1/2
                  -translate-y-1/2
                  text-[var(--primary-foreground)]
                  transition-all
                  duration-200
                `,
                checked
                  ? "scale-100 opacity-100"
                  : "scale-75 opacity-0",
              )}
            />
          )}
        </div>

        {/* ==============================================
            CONTENT
        ============================================== */}

        <div className="min-w-0 flex-1 space-y-1">

          {/* ============================================
              LABEL ROW
          ============================================= */}

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >

            {/* ICON */}

            {icon && (
              <div
                className="
                  shrink-0
                  text-[var(--brand-primary)]
                "
              >
                {icon}
              </div>
            )}

            {/* LABEL */}

            <span
              className={clsx(
                sizeMap[size].text,
                "font-medium",
                disabled
                  ? "text-[var(--text-muted)]"
                  : "text-[var(--fg)]",
              )}
            >
              {label}
            </span>

            {/* BADGE */}

            {badge && (
              <span
                className={clsx(
                  `
                    inline-flex
                    items-center
                    rounded-full
                    border
                    px-2
                    py-0.5
                    text-xs
                    font-medium
                  `,
                  toneMap[
                    badge.tone ||
                    "neutral"
                  ],
                )}
              >
                {badge.label}
              </span>
            )}

          </div>

          {/* ============================================
              DESCRIPTION
          ============================================= */}

          {description && (
            <p
              className="
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {description}
            </p>
          )}

        </div>

      </label>

      {/* ================================================
          ERROR
      ================================================= */}

      {error && (
        <p
          className="
            px-1
            text-xs
            text-[var(--danger)]
          "
        >
          {error}
        </p>
      )}

    </div>
  );
}
