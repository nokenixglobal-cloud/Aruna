//===============================================
// apps/web/components/ui/forms/TextAreaInput.tsx
//===============================================
"use client";

import {
  ChangeEvent,
  ReactNode,
  useEffect,
  useRef,
} from "react";

import clsx from "clsx";

// =====================================================
// PROPS
// =====================================================

type Props = {
  label?: string;
  value?: string;
  placeholder?: string;

  /**
   * rows={1}
   * = tepat 50px, sama seperti TextInput md.
   *
   * rows={2}
   * = tinggi awal 100px.
   *
   * rows={3}
   * = tinggi awal 150px.
   *
   * Textarea akan otomatis bertambah tinggi
   * mengikuti isi tanpa scrollbar internal.
   */
  rows?: number;

  required?: boolean;
  disabled?: boolean;

  error?: string;
  helperText?: string;

  iconLeft?: ReactNode;
  iconRight?: ReactNode;

  onChange?: (
    value: string,
  ) => void;

  className?: string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function TextAreaInput({
  label,
  value,
  placeholder,

  rows = 3,

  required = false,
  disabled = false,

  error,
  helperText,

  iconLeft,
  iconRight,

  onChange,
  className,
}: Props) {

  // ===================================================
  // REF
  // ===================================================

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  // ===================================================
  // BASE HEIGHT
  // ===================================================

  const baseHeight =
    Math.max(
      1,
      rows,
    ) * 50;

  // ===================================================
  // AUTO GROW
  // ===================================================

  const resizeTextarea = () => {

    const textarea =
      textareaRef.current;

    if (!textarea) {
      return;
    }

    textarea.style.height =
      `${baseHeight}px`;

    const contentHeight =
      textarea.scrollHeight;

    if (
      contentHeight >
      baseHeight
    ) {
      textarea.style.height =
        `${contentHeight}px`;
    }
  };

  // ===================================================
  // INITIAL / VALUE RESIZE
  // ===================================================

  useEffect(() => {
    resizeTextarea();
  }, [
    value,
    rows,
  ]);

  // ===================================================
  // CHANGE HANDLER
  // ===================================================

  const handleChange = (
    event: ChangeEvent<HTMLTextAreaElement>,
  ) => {

    resizeTextarea();

    onChange?.(
      event.target.value,
    );
  };

  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div
      className="
        relative
        w-full
      "
    >

      {/* =================================================
          LABEL
      ================================================= */}

      {label && (

        <label
          className="
            mb-2
            block
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >

          {label}

          {required && (

            <span
              className="
                ml-1
                text-[var(--danger)]
              "
            >
              *
            </span>

          )}

        </label>

      )}

      {/* =================================================
          TEXTAREA WRAPPER
      ================================================= */}

      <div
        className="
          relative
          flex
          items-start
        "
      >

        {/* =================================================
            LEFT ICON
        ================================================= */}

        {iconLeft && (

          <span
            className="
              pointer-events-none
              absolute
              left-5
              top-4
              z-10
              flex
              items-center
              text-[var(--brand-primary)]
            "
          >
            {iconLeft}
          </span>

        )}

        {/* =================================================
            TEXTAREA
        ================================================= */}

        <textarea
          ref={textareaRef}

          value={
            value ?? ""
          }

          rows={rows}

          required={required}

          placeholder={
            placeholder
          }

          disabled={
            disabled
          }

          onChange={
            handleChange
          }

          style={{
            height:
              `${baseHeight}px`,
            minHeight:
              `${baseHeight}px`,
          }}

          className={clsx(

            // BASE
            `
              block
              w-full
              resize-none
              overflow-hidden
              rounded-2xl
              border
              px-5
              py-3
              text-sm
              leading-6
              outline-none
              transition-all
              duration-200
            `,

            // SURFACE
            `
              border-[var(--border-soft)]
              bg-[var(--surface)]
              text-[var(--fg)]
            `,

            // PLACEHOLDER
            `
              placeholder:text-[var(--text-soft)]
            `,

            // HOVER
            `
              hover:border-[var(--brand-primary-hover)]
              hover:bg-[var(--surface-soft)]
            `,

            // FOCUS
            `
              focus:border-[var(--brand-primary)]
              focus:ring-2
              focus:ring-[var(--brand-primary-soft)]
            `,

            // LEFT
            iconLeft
              ? "pl-12"
              : "pl-5",

            // RIGHT
            iconRight
              ? "pr-12"
              : "pr-5",

            // DISABLED
            disabled && `
              cursor-not-allowed
              opacity-50
            `,

            // ERROR
            error && `
              border-[var(--danger)]
              focus:border-[var(--danger)]
              focus:ring-[color:var(--danger)]/15
            `,

            className,
          )}
        />

        {/* =================================================
            RIGHT ICON
        ================================================= */}

        {iconRight && (

          <span
            className="
              pointer-events-none
              absolute
              right-5
              top-1/2
              z-10
              flex
              -translate-y-1/2
              items-center
              text-[var(--text-soft)]
            "
          >
            {iconRight}
          </span>

        )}

      </div>

      {/* =================================================
          HELPER TEXT
      ================================================= */}

      {helperText &&
        !error && (

          <p
            className="
              mt-1.5
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {helperText}
          </p>

        )}

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (

        <p
          className="
            mt-1.5
            text-xs
            font-medium
            leading-5
            text-[var(--danger)]
          "
        >
          {error}
        </p>

      )}

    </div>
  );
}

