//=============================================
// apps/web/components/ui/forms/SelectInput.tsx
//=============================================

"use client";

type Option = {
  label: string;
  value: string;
};

type Props = {
  label?: string;
  value?: string;
  options?:
    | Option[]
    | null
    | undefined
    | any;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  onChange?: (value: string) => void;
};

export default function SelectInput({
  label,
  value = "",
  options,
  placeholder = "Pilih opsi",
  required = false,
  disabled = false,
  error,
  onChange,
}: Props) {

  // =====================================================
  // SAFE OPTIONS
  // =====================================================

  let safeOptions: Option[] = [];

  if (Array.isArray(options)) {
    safeOptions = options;
  } else if (
    options &&
    Array.isArray(options.data)
  ) {
    safeOptions = options.data;
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="w-full space-y-1.5">

      {/* =================================================
          LABEL
      ================================================= */}

      {label && (
        <label
          className="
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
                text-xs
                font-medium
                italic
                text-[var(--brand-primary)]
              "
            >
              (wajib isi)
            </span>
          )}
        </label>
      )}

      {/* =================================================
          SELECT WRAPPER
      ================================================= */}

      <div className="relative">

        <select
          value={value ?? ""}
          disabled={disabled}
          onChange={(event) =>
            onChange?.(
              event.target.value,
            )
          }
          aria-invalid={
            Boolean(error)
          }
          className={`
            h-11
            w-full
            appearance-none
            rounded-xl
            border
            bg-[var(--surface)]
            px-3
            py-2
            pr-10
            text-sm
            text-[var(--fg)]
            outline-none
            transition-all
            duration-200

            ${
              error
                ? `
                  border-[var(--danger)]
                  focus:border-[var(--danger)]
                  focus:ring-2
                  focus:ring-[var(--danger)]
                  focus:ring-opacity-20
                `
                : `
                  border-[var(--border-soft)]
                  hover:border-[var(--brand-primary-hover)]
                  focus:border-[var(--brand-primary)]
                  focus:ring-2
                  focus:ring-[var(--brand-primary)]
                  focus:ring-opacity-20
                `
            }

            ${
              disabled
                ? `
                  cursor-not-allowed
                  opacity-60
                `
                : `
                  cursor-pointer
                `
            }
          `}
        >

          {/* =================================================
              PLACEHOLDER
          ================================================= */}

          <option
            value=""
            disabled={required}
          >
            {placeholder}
          </option>

          {/* =================================================
              OPTIONS
          ================================================= */}

          {safeOptions.map(
            (option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ),
          )}

        </select>

        {/* =================================================
            CUSTOM ARROW
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            right-3
            top-1/2
            flex
            -translate-y-1/2
            items-center
            justify-center
            text-[var(--text-soft)]
          "
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </div>

      </div>

      {/* =================================================
          EMPTY STATE
      ================================================= */}

      {safeOptions.length === 0 &&
        !disabled &&
        !error && (
          <p
            className="
              text-xs
              italic
              text-[var(--text-soft)]
            "
          >
            Tidak ada data pilihan.
          </p>
        )}

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <p
          className="
            text-xs
            font-medium
            text-[var(--danger)]
          "
        >
          {error}
        </p>
      )}

    </div>
  );
}