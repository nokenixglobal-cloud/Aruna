//===========================================
// apps/web/components/ui/forms/TextInput.tsx
//===========================================

"use client";

import {
  ChangeEvent,
  InputHTMLAttributes,
  ReactNode,
  useEffect,
  useState,
} from "react";

import clsx from "clsx";

import {
  Eye,
  EyeOff,
  X,
} from "lucide-react";

// =====================================================
// NATIVE PROPS
// =====================================================

type NativeInputProps =
  InputHTMLAttributes<HTMLInputElement>;

// =====================================================
// PROPS
// =====================================================

export interface TextInputProps
  extends Omit<
    NativeInputProps,
    "onChange" | "value" | "size"
  > {
  label?: string;

  value?: string | number;

  defaultValue?: string | number;

  format?:
    | "thousand"
    | "decimal2";

  onChange?: (
    value: string,
    event?: ChangeEvent<HTMLInputElement>,
  ) => void;

  onValueChange?: (
    value: string | number,
    event?: ChangeEvent<HTMLInputElement>,
  ) => void;

  onChangeEvent?: (
    event: ChangeEvent<HTMLInputElement>,
  ) => void;

  error?: string;
  helperText?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  icon?: ReactNode;
  prefix?: string;
  suffix?: string;
  size?:
    | "sm"
    | "md"
    | "lg";

  variant?:
    | "default"
    | "soft"
    | "ghost";

  fullWidth?: boolean;

  clearable?: boolean;

  loading?: boolean;
}

// =====================================================
// FORMAT DECIMAL 2
// =====================================================

function formatDecimal2(
  val: string,
): string {
  if (!val) {
    return "";
  }

  const raw = String(val)
    .trim()
    .replace(/[^\d.,]/g, "");

  if (!raw) {
    return "";
  }

  const lastComma =
    raw.lastIndexOf(",");

  const lastDot =
    raw.lastIndexOf(".");

  /*
   * Format Inggris:
   *
   * 1,500.50
   *
   * Koma = ribuan
   * Titik = desimal
   *
   * Jika ada titik, titik dianggap
   * sebagai separator desimal.
   */
  let integerPart = raw;
  let decimalPart = "";

  if (lastDot >= 0) {
    integerPart =
      raw
        .slice(0, lastDot)
        .replace(/[,]/g, "");

    decimalPart =
      raw
        .slice(lastDot + 1)
        .replace(/[.,]/g, "");
  } else if (lastComma >= 0) {
    /*
     * Jika user memasukkan koma saja,
     * tetap anggap sebagai separator desimal
     * agar input lebih fleksibel.
     *
     * 1,5 -> 1.50
     */
    integerPart =
      raw
        .slice(0, lastComma)
        .replace(/[.,]/g, "");

    decimalPart =
      raw
        .slice(lastComma + 1)
        .replace(/[.,]/g, "");
  }

  if (!integerPart) {
    integerPart = "0";
  }

  decimalPart =
    decimalPart.slice(0, 2);

  const normalized =
    decimalPart !== ""
      ? `${integerPart}.${decimalPart}`
      : integerPart;

  const numberValue =
    Number(normalized);

  if (
    !Number.isFinite(
      numberValue,
    )
  ) {
    return "";
  }

  return numberValue.toLocaleString(
    "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  );
}

// =====================================================
// COMPONENT
// =====================================================

export default function TextInput({
  label,

  value,

  defaultValue,

  type = "text",

  format,

  required,

  disabled,

  error,

  helperText,

  loading,

  readOnly,

  icon,

  iconLeft,

  iconRight,

  prefix,

  suffix,

  size = "md",

  variant = "default",

  fullWidth = true,

  clearable,

  onChange,

  onValueChange,

  onChangeEvent,

  className,

  ...props
}: TextInputProps) {
  // ===================================================
  // STATE
  // ===================================================

  const [
    internalValue,
    setInternalValue,
  ] = useState<
    string | number
  >(
    value ??
      defaultValue ??
      "",
  );

  const [
    isEditing,
    setIsEditing,
  ] = useState(false);

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  // ===================================================
  // SYNC CONTROLLED VALUE
  // ===================================================

  useEffect(() => {
    if (
      value === undefined
    ) {
      return;
    }

    /*
     * PENTING:
     *
     * Saat decimal2 sedang diedit,
     * jangan timpa internalValue dari parent.
     *
     * Contoh user sedang mengetik:
     *
     * 1,
     *
     * Parent mungkin sudah mengubahnya
     * menjadi number 1.
     *
     * Kalau internalValue ditimpa 1,
     * koma akan hilang.
     */
    if (
      format === "decimal2" &&
      isEditing
    ) {
      return;
    }

    /*
     * THOUSAND FORMAT
     */
    if (
      format === "thousand"
    ) {
      setInternalValue(
        formatThousand(
          String(value),
        ),
      );

      return;
    }

    setInternalValue(value);
  }, [
    value,
    format,
    isEditing,
  ]);

  // ===================================================
  // PASSWORD
  // ===================================================

  const isPassword =
    type === "password";

  const finalType =
    isPassword
      ? showPassword
        ? "text"
        : "password"
      : type;

  // ===================================================
  // DISPLAY VALUE
  // ===================================================

  const finalValue =
    format === "decimal2"
      ? isEditing
        ? internalValue
        : value !== undefined
          ? formatDecimal2(
              String(value),
            )
          : formatDecimal2(
              String(internalValue),
            )
      : value !== undefined
        ? formatDisplayValue(
            value,
            format,
          )
        : internalValue;
  // ===================================================
  // FORMAT THOUSAND
  // ===================================================

  function formatThousand(
    val: string,
  ): string {
    if (!val) {
      return "";
    }

    const normalized =
      String(val)
        .replace(
          /\./g,
          "",
        )
        .replace(
          ",",
          ".",
        );

    const numberValue =
      Number(normalized);

    if (
      !Number.isFinite(
        numberValue,
      )
    ) {
      return "";
    }

    return Math.round(
      numberValue,
    ).toLocaleString(
      "id-ID",
    );
  }

  // ===================================================
  // DISPLAY FORMAT
  // ===================================================

  function formatDisplayValue(
    val: string | number,
    currentFormat?:
      | "thousand"
      | "decimal2",
  ): string | number {
    if (
      currentFormat ===
      "thousand"
    ) {
      return formatThousand(
        String(val),
      );
    }

    /*
     * decimal2 TIDAK diformat di sini.
     *
     * Formatting decimal2 dilakukan
     * ketika blur.
     */
    return val;
  }

  // ===================================================
  // CHANGE HANDLER
  // ===================================================

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    let raw =
      event.target.value;

    // =================================================
    // THOUSAND FORMAT
    // =================================================

    if (
      format === "thousand"
    ) {
      /*
       * Ambil hanya angka.
       *
       * 1.000
       * menjadi:
       *
       * 1000
       */
      const numericValue =
        raw.replace(
          /\D/g,
          "",
        );

      /*
       * Format tampilan.
       */
      const formatted =
        formatThousand(
          numericValue,
        );

      /*
       * Untuk uncontrolled.
       */
      if (
        value === undefined
      ) {
        setInternalValue(
          formatted,
        );
      }

      onChangeEvent?.(
        event,
      );

      /*
       * Parent menerima:
       *
       * "1000"
       *
       * bukan:
       *
       * "1.000"
       */
      onValueChange?.(
        numericValue,
        event,
      );

      onChange?.(
        numericValue,
        event,
      );

      return;
    }

    // =================================================
    // DECIMAL 2
    // =================================================

    if (
      format === "decimal2"
    ) {
      /*
      * FORMAT INGGRIS
      *
      * 1,500.50
      *
      * Koma  = ribuan
      * Titik = desimal
      */

      raw =
        raw.replace(
          /[^\d.,]/g,
          "",
        );

      /*
      * Hanya gunakan titik terakhir
      * sebagai separator decimal.
      */
      const lastDot =
        raw.lastIndexOf(".");

      let integerPart = raw;
      let decimalPart = "";

      if (lastDot >= 0) {
        integerPart =
          raw
            .slice(0, lastDot)
            .replace(/[.,]/g, "");

        decimalPart =
          raw
            .slice(lastDot + 1)
            .replace(/[.,]/g, "");
      } else {
        /*
        * Tidak ada titik.
        * Semua koma dianggap pemisah ribuan.
        */
        integerPart =
          raw.replace(/[.,]/g, "");
      }

      /*
      * Maksimal 2 angka desimal.
      */
      decimalPart =
        decimalPart.slice(0, 2);

      /*
      * Saat sedang mengetik,
      * tetap pertahankan titik decimal.
      *
      * Contoh:
      *
      * 1500.
      * 1500.5
      * 1500.50
      */
      raw =
        lastDot >= 0
          ? `${integerPart}.${decimalPart}`
          : integerPart;

      setInternalValue(raw);

      onChangeEvent?.(
        event,
      );

      /*
      * Parent menerima NUMBER.
      *
      * 1,500.50
      *     ↓
      * 1500.5
      */
      const numericValue =
        Number(raw);

      onValueChange?.(
        Number.isFinite(
          numericValue,
        )
          ? numericValue
          : 0,
        event,
      );

      onChange?.(
        raw,
        event,
      );

      return;
    }
    // =================================================
    // NORMAL INPUT
    // =================================================

    const parsed =
      type === "number" &&
      raw !== ""
        ? Number(raw)
        : raw;

    if (
      value === undefined
    ) {
      setInternalValue(
        parsed,
      );
    }

    onChangeEvent?.(
      event,
    );

    onValueChange?.(
      parsed,
      event,
    );

    onChange?.(
      String(parsed),
      event,
    );
  };

  // ===================================================
  // SIZE
  // ===================================================

  const sizeMap = {
    sm:
      "h-[42px] text-xs",

    md:
      "h-[50px] text-sm",

    lg:
      "h-[54px] text-base",
  };

  // ===================================================
  // VARIANT
  // ===================================================

  const variantMap = {
    default: `
      border
      border-[var(--border-soft)]
      bg-[var(--surface)]
    `,

    soft: `
      border
      border-[var(--border-soft)]
      bg-[var(--surface-soft)]
    `,

    ghost: `
      border
      border-transparent
      bg-transparent
    `,
  };

  // ===================================================
  // LEFT / RIGHT SPACING
  // ===================================================

  const hasLeftElement =
    Boolean(
      prefix ||
        iconLeft ||
        icon,
    );

  const hasRightElement =
    Boolean(
      suffix ||
        iconRight ||
        isPassword ||
        clearable ||
        loading,
    );

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div
      className={clsx(
        "relative w-full",
        !fullWidth &&
          "w-auto",
      )}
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
          INPUT WRAPPER
      ================================================= */}

      <div
        className="
          relative
          flex
          items-center
        "
      >
        {/* =================================================
            PREFIX
        ================================================= */}

        {prefix && (
          <span
            className="
              pointer-events-none
              absolute
              left-5
              z-10
              text-sm
              font-medium
              text-[var(--text-soft)]
            "
          >
            {prefix}
          </span>
        )}

        {/* =================================================
            LEFT ICON
        ================================================= */}

        {(iconLeft || icon) &&
          !prefix && (
            <span
              className="
                pointer-events-none
                absolute
                left-5
                z-10
                flex
                items-center
                text-[var(--brand-primary)]
              "
            >
              {iconLeft ||
                icon}
            </span>
          )}

        {/* =================================================
            INPUT
        ================================================= */}

        <input
          {...props}
          type={finalType}
          value={
            finalValue ?? ""
          }
          disabled={
            disabled ||
            loading
          }
          readOnly={readOnly}
          onChange={
            handleChange
          }
          onFocus={(event) => {
            if (format === "decimal2") {
              /*
              * Ambil nilai yang BENAR-BENAR
              * terlihat di input.
              *
              * 1,500.50
              *     ↓
              * 1500.50
              */
              const current =
                event.currentTarget.value;

              const editingValue =
                current
                  .replace(
                    /,/g,
                    "",
                  )
                  .replace(
                    /\s/g,
                    "",
                  );

              setIsEditing(true);

              if (
                editingValue ===
                "0.00"
              ) {
                setInternalValue("");
                event.currentTarget.value = "";
              } else {
                setInternalValue(
                  editingValue,
                );
              }
            }

            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            if (
              format === "decimal2"
            ) {
              /*
              * Ambil nilai yang sedang diketik.
              *
              * Contoh:
              *
              * 1500,5
              */
              const formatted =
                formatDecimal2(
                  event.target.value,
                );

              /*
              * Simpan hasil final.
              *
              * 1500,5
              *     ↓
              * 1.500,50
              */
              setInternalValue(
                formatted,
              );

              /*
              * Keluar dari mode editing.
              */
              setIsEditing(false);

              /*
              * Update DOM langsung.
              */
              event.target.value =
                formatted;

              /*
              * Kirim NUMBER ke parent.
              *
              * 1.500,50
              *     ↓
              * 1500.5
              */
              const numericValue =
                Number(formatted);

              onValueChange?.(
                Number.isFinite(
                  numericValue,
                )
                  ? numericValue
                  : 0,
                event,
              );

              /*
              * Kirim formatted string
              * ke onChange.
              */
              onChange?.(
                formatted,
                event,
              );
            }

            props.onBlur?.(
              event,
            );
          }}
          onKeyDown={(event) => {
            if (
              event.key ===
              "Enter"
            ) {
              (
                event.target as
                  HTMLInputElement
              ).blur();
            }

            props.onKeyDown?.(
              event,
            );
          }}
          className={clsx(
            // BASE
            `
              w-full
              rounded-xl
              transition-all
              duration-200
              outline-none
            `,

            // TEXT
            `
              text-[var(--fg)]
              placeholder:text-[var(--text-soft)]
            `,

            // SIZE
            sizeMap[size],

            // VARIANT
            variantMap[
              variant
            ],

            // LEFT
            hasLeftElement
              ? "pl-12"
              : "px-5",

            // RIGHT
            hasRightElement
              ? "pr-14"
              : "pr-5",

            // FOCUS
            `
              focus:border-[var(--brand-primary)]
              focus:ring-2
              focus:ring-[var(--brand-primary-soft)]
            `,

            // HOVER
            `
              hover:border-[var(--brand-primary-hover)]
              hover:bg-[var(--surface-soft)]
            `,

            // DISABLED
            disabled &&
              `
                cursor-not-allowed
                opacity-50
              `,

            // READONLY
            readOnly &&
              `
                border-dashed
                bg-[var(--surface-soft)]
              `,

            // ERROR
            error &&
              `
                border-[var(--danger)]
                focus:border-[var(--danger)]
                focus:ring-2
                focus:ring-[color:var(--danger)]/15
              `,

            className,
          )}
        />

        {/* =================================================
            RIGHT ICON
        ================================================= */}

        {iconRight &&
          !suffix &&
          !clearable &&
          !isPassword &&
          !loading && (
            <span
              className="
                pointer-events-none
                absolute
                right-5
                z-10
                flex
                items-center
                text-[var(--text-soft)]
              "
            >
              {iconRight}
            </span>
          )}

        {/* =================================================
            SUFFIX
        ================================================= */}

        {suffix && (
          <span
            className="
              pointer-events-none
              absolute
              right-5
              z-10
              text-sm
              font-medium
              text-[var(--text-soft)]
            "
          >
            {suffix}
          </span>
        )}

        {/* =================================================
            CLEAR
        ================================================= */}

        {clearable &&
          finalValue &&
          !isPassword &&
          !loading && (
            <button
              type="button"
              aria-label="Bersihkan input"
              onClick={() =>
                handleChange({
                  target: {
                    value: "",
                  },
                } as ChangeEvent<HTMLInputElement>)
              }
              className="
                absolute
                right-4
                z-20
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
                text-[var(--text-soft)]
                transition
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
              "
            >
              <X size={16} />
            </button>
          )}

        {/* =================================================
            PASSWORD
        ================================================= */}

        {isPassword &&
          !loading && (
            <button
              type="button"
              aria-label={
                showPassword
                  ? "Sembunyikan password"
                  : "Tampilkan password"
              }
              onClick={() =>
                setShowPassword(
                  (current) =>
                    !current,
                )
              }
              className="
                absolute
                right-4
                z-20
                flex
                h-7
                w-7
                items-center
                justify-center
                rounded-lg
                text-[var(--text-soft)]
                transition
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
              "
            >
              {showPassword ? (
                <EyeOff
                  size={16}
                />
              ) : (
                <Eye
                  size={16}
                />
              )}
            </button>
          )}

        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (
          <div
            className="
              absolute
              right-5
              z-20
              h-4
              w-4
              animate-spin
              rounded-full
              border-2
              border-[var(--brand-primary)]
              border-t-transparent
            "
            aria-label="Memuat"
          />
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