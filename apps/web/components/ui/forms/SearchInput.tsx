//=============================================
// apps\web\components\ui\forms\SearchInput.tsx
//=============================================

"use client";

import {
  useEffect,
  useRef,
} from "react";

import {
  Search,
  X,
} from "lucide-react";

import clsx from "clsx";

// =====================================================
// PROPS
// =====================================================

type Props = {
  label?: string;

  placeholder?: string;

  icon?: React.ElementType;

  value?: string;

  onChange?: (
    value: string,
  ) => void;

  onFocus?: (
    event: React.FocusEvent<HTMLInputElement>,
  ) => void;

  onBlur?: (
    event: React.FocusEvent<HTMLInputElement>,
  ) => void;

  onClear?: () => void;

  disabled?: boolean;

  clearable?: boolean;

  autoFocus?: boolean;

  className?: string;

  inputClassName?: string;

  id?: string;

  name?: string;

  "aria-label"?: string;

  "aria-controls"?: string;

  "aria-expanded"?: boolean;
};

// =====================================================
// COMPONENT
// =====================================================

export default function SearchInput({
  label,
  placeholder = "Cari data...",
  icon: Icon = Search,
  value,
  onChange,
  onFocus,
  onBlur,
  onClear,
  disabled = false,
  clearable = true,
  autoFocus = false,
  className,
  inputClassName,
  id,
  name,
  "aria-label": ariaLabel,
  "aria-controls": ariaControls,
  "aria-expanded": ariaExpanded,
}: Props) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const currentValue =
    value ?? "";

  const hasValue =
    currentValue.length > 0;

  // ===================================================
  // AUTO FOCUS
  // ===================================================

  useEffect(() => {
    if (
      autoFocus &&
      !disabled
    ) {
      inputRef.current?.focus();
    }
  }, [
    autoFocus,
    disabled,
  ]);

  // ===================================================
  // CLEAR
  // ===================================================

  const handleClear = () => {
    if (disabled) {
      return;
    }

    if (onClear) {
      onClear();
    } else {
      onChange?.("");
    }

    inputRef.current?.focus();
  };

  // ===================================================
  // KEYBOARD
  // ===================================================

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key === "Escape" &&
      hasValue
    ) {
      event.preventDefault();
      handleClear();
    }
  };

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
      {/* =================================================
          LABEL
      ================================================= */}

      {label && (
        <label
          htmlFor={id}
          className="
            block
            text-sm
            font-medium
            text-[var(--fg)]
          "
        >
          {label}
        </label>
      )}

      {/* =================================================
          INPUT WRAPPER
      ================================================= */}

      <div className="relative">
        {/* =================================================
            SEARCH ICON
        ================================================= */}

        <Icon
          size={18}
          aria-hidden="true"
          className="
            pointer-events-none
            absolute
            left-3
            top-1/2
            z-10
            -translate-y-1/2
            text-[var(--text-soft)]
            transition-colors
            duration-200
          "
        />

        {/* =================================================
            INPUT
        ================================================= */}

        <input
          ref={inputRef}
          id={id}
          name={name}
          type="search"
          value={currentValue}
          disabled={disabled}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          aria-label={
            ariaLabel ||
            label ||
            placeholder
          }
          aria-controls={
            ariaControls
          }
          aria-expanded={
            ariaExpanded
          }
          onChange={(event) => {
            onChange?.(
              event.target.value,
            );
          }}
          onFocus={onFocus}
          onBlur={onBlur}
          onKeyDown={handleKeyDown}
          className={clsx(
            `
              h-11
              w-full

              rounded-xl

              border
              border-[var(--border-soft)]

              bg-[var(--surface)]

              py-2.5
              pl-10

              text-sm
              text-[var(--fg)]

              placeholder:text-[var(--text-soft)]

              outline-none

              transition-all
              duration-200

              hover:border-[var(--brand-primary-hover)]

              focus:border-[var(--brand-primary)]

              focus:bg-[var(--surface)]

              focus:ring-4
              focus:ring-[var(--brand-primary-soft)]

              disabled:cursor-not-allowed
              disabled:opacity-60

              disabled:hover:border-[var(--border-soft)]

              [&::-webkit-search-cancel-button]:appearance-none
              [&::-webkit-search-decoration]:appearance-none
            `,
            clearable &&
              hasValue
              ? "pr-10"
              : "pr-4",
            inputClassName,
          )}
        />

        {/* =================================================
            CLEAR BUTTON
        ================================================= */}

        {clearable &&
          hasValue &&
          !disabled && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              title="Hapus pencarian"
              onMouseDown={(
                event,
              ) => {
                /*
                 * Mencegah input kehilangan
                 * focus sebelum clear dijalankan.
                 */
                event.preventDefault();
              }}
              onClick={
                handleClear
              }
              className="
                absolute
                right-2
                top-1/2
                z-20

                flex
                h-7
                w-7
                -translate-y-1/2
                items-center
                justify-center

                rounded-lg

                text-[var(--text-soft)]

                transition

                hover:bg-[var(--surface-soft)]
                hover:text-[var(--fg)]

                focus:outline-none
                focus:ring-2
                focus:ring-[var(--brand-primary-soft)]
              "
            >
              <X
                size={16}
                aria-hidden="true"
              />
            </button>
          )}
      </div>
    </div>
  );
}
