//============================================
// apps/web/components/ui/forms/ColorField.tsx
//============================================

"use client";

import clsx from "clsx";

// =====================================================
// TYPES
// =====================================================

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;

  disabled?: boolean;
  error?: string;
  className?: string;
}

// =====================================================
// COMPONENT
// =====================================================

export default function ColorField({
  label,
  value,
  onChange,
  description,
  disabled = false,
  error,
  className,
}: ColorFieldProps) {

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className={clsx(
        "w-full space-y-2",
        className,
      )}
    >

      {/* ===============================================
          LABEL
      =============================================== */}

      <label
        className="
          block
          text-sm
          font-semibold
          text-[var(--fg)]
        "
      >
        {label}
      </label>

      {/* ===============================================
          DESCRIPTION
      =============================================== */}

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

      {/* ===============================================
          COLOR INPUT
      =============================================== */}

      <div
        className="
          flex
          items-center
          gap-3
        "
      >

        {/* =============================================
            COLOR PICKER
        ============================================= */}

        <div
          className="
            relative
            h-12
            w-12
            shrink-0
            overflow-hidden
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            shadow-sm
            transition-all
            duration-200
            hover:border-[var(--brand-primary-hover)]
            focus-within:border-[var(--brand-primary)]
            focus-within:ring-2
            focus-within:ring-[var(--brand-primary-soft)]
          "
        >

          <input
            type="color"
            value={value}
            disabled={disabled}
            onChange={(event) =>
              onChange(
                event.target.value,
              )
            }
            aria-label={`${label} color picker`}
            className="
              absolute
              inset-0
              h-full
              w-full
              cursor-pointer
              border-0
              bg-transparent
              p-0
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          />

        </div>

        {/* =============================================
            HEX INPUT
        ============================================= */}

        <div
          className="
            relative
            flex-1
          "
        >

          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(event) =>
              onChange(
                event.target.value,
              )
            }
            placeholder="#10B981"
            spellCheck={false}
            autoComplete="off"
            className={clsx(
              `
                h-12
                w-full
                rounded-xl
                border
                bg-[var(--surface)]
                px-4
                text-sm
                font-medium
                text-[var(--fg)]
                outline-none
                transition-all
                duration-200
                placeholder:text-[var(--text-soft)]
              `,

              error
                ? `
                  border-[var(--danger)]
                  focus:ring-2
                  focus:ring-[var(--danger)]
                  focus:ring-opacity-20
                `
                : `
                  border-[var(--border-soft)]
                  hover:border-[var(--brand-primary-hover)]
                  focus:border-[var(--brand-primary)]
                  focus:ring-2
                  focus:ring-[var(--brand-primary-soft)]
                `,

              `
                disabled:cursor-not-allowed
                disabled:opacity-50
              `,
            )}
          />

        </div>

      </div>

      {/* ===============================================
          COLOR PREVIEW
      =============================================== */}

      <div
        className="
          flex
          items-center
          gap-2
          text-[10px]
          text-[var(--text-soft)]
        "
      >

        <span
          className="
            h-2.5
            w-2.5
            rounded-full
            border
            border-[var(--border-soft)]
          "
          style={{
            backgroundColor:
              value || "transparent",
          }}
        />

        <span>
          {value || "Belum dipilih"}
        </span>

      </div>

      {/* ===============================================
          ERROR
      =============================================== */}

      {error && (
        <p
          className="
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