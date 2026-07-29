//====================================================
// D:\aruna\apps\web\components\ui\forms\TextInput.tsx
//====================================================

"use client";

import {
  ChangeEvent,
  InputHTMLAttributes,
  ReactNode,
  useEffect,
  useState,
} from "react";
import clsx from "clsx";
import { Eye, EyeOff, X } from "lucide-react";

type NativeInputProps = InputHTMLAttributes<HTMLInputElement>;

export interface TextInputProps extends Omit<
  NativeInputProps,
  "onChange" | "value" | "size"
> {
  label?: string;
  value?: string | number;
  defaultValue?: string | number;
  format?: "thousand" | "decimal2";
  onChange?: (
    value: string,
    event?: ChangeEvent<HTMLInputElement>
  ) => void;
  onValueChange?: (
    value: string | number,
    event?: ChangeEvent<HTMLInputElement>
  ) => void;

  onChangeEvent?: (
    e: ChangeEvent<HTMLInputElement>
  ) => void;

  error?: string;
  helperText?: string;

  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  icon?: ReactNode;
  prefix?: string;
  suffix?: string;

  size?: "sm" | "md" | "lg";
  variant?: "default" | "soft" | "ghost";
  fullWidth?: boolean;
  clearable?: boolean;
  loading?: boolean;
}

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
  const [internalValue, setInternalValue] = useState<string | number>(
    value ?? defaultValue ?? ""
  );
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const finalType = isPassword ? (showPassword ? "text" : "password") : type;
  const finalValue = value !== undefined ? value : internalValue;
  const formatDecimal2 = (val: string) => {
    const clean = val.replace(/\./g, "").replace(",", ".");
    const num = Number(clean || 0);

    const fixed = num.toFixed(2);
    const [a, b] = fixed.split(".");

    const left = a.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${left},${b}`;
  };  

//============ FORMAT RIBUAN =========================//
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;
    if (format === "thousand") {
      raw = raw.replace(/\D/g, "");
      const formatted = raw.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      if (value === undefined) setInternalValue(formatted);
      onChangeEvent?.(e);
      onValueChange?.(raw, e);
      onChange?.(raw, e);
      return;
    }

  if (format === "decimal2") {
    raw = raw.replace(/[^\d.,]/g, "");
    const firstComma = raw.indexOf(",");
    const firstDot = raw.indexOf(".");
    const decimalPos =
      firstComma >= 0 && firstDot >= 0
        ? Math.max(firstComma, firstDot)
        : firstComma >= 0
        ? firstComma
        : firstDot;
    if (decimalPos >= 0) {
      const left = raw.slice(0, decimalPos).replace(/[.,]/g, "");
      const right = raw.slice(decimalPos + 1).replace(/[.,]/g, "");
      raw = `${left},${right}`;
    } else {
      raw = raw.replace(/[.,]/g, "");
    }
    if (value === undefined) setInternalValue(raw);
    onChangeEvent?.(e);
    onValueChange?.(raw, e);
    onChange?.(raw, e);
    return;
  }
    const parsed =
      type === "number" && raw !== ""
        ? Number(raw)
        : raw;

    if (value === undefined) setInternalValue(parsed);
    onChangeEvent?.(e);
    onValueChange?.(parsed, e);
    onChange?.(String(parsed), e);
  };

  const sizeMap = {
    sm: "h-9 text-sm",
    md: "h-11 text-sm",
    lg: "h-13 text-base",
  };

  const variantMap = {
    default:
      "border border-slate-300 bg-white/90 backdrop-blur-sm " +
      "dark:border-slate-700 dark:bg-slate-900/70 " +
      "hover:border-slate-400 dark:hover:border-slate-500",

    soft:
      "border border-slate-200 bg-slate-50/80 backdrop-blur-sm " +
      "dark:border-slate-700 dark:bg-slate-800/60 " +
      "hover:border-slate-300 dark:hover:border-slate-500",

    ghost:
      "border border-transparent bg-transparent " +
      "hover:bg-slate-100 dark:hover:bg-slate-800/50",
  };

  return (
    <div className={clsx("space-y-1.5", fullWidth && "w-full")}>
      {label && (
        <label className="text-sm font-semibold tracking-wide text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="ml-1 text-xs italic text-primary">(wajib)</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {prefix && <span className="absolute left-3 text-gray-400 text-sm">{prefix}</span>}
        {(iconLeft || icon) && !prefix && (
          <span className="absolute left-3 text-gray-400">
            {iconLeft || icon}
          </span>
        )}

        <input
          {...props}
          type={finalType}
          value={finalValue ?? ""}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleChange}
          onFocus={(e) => {
            if (format === "decimal2") {
              const current = String(finalValue || "");

              if (current === "0,00") {
                if (value === undefined) setInternalValue("");
                e.target.value = "";
              }
            }
            props.onFocus?.(e);
          }}    

          onBlur={(e) => {
            if (format === "decimal2") {
              const formatted = formatDecimal2(e.target.value);
              if (value === undefined) setInternalValue(formatted);
              e.target.value = formatted;
              onValueChange?.(formatted, e);
              onChange?.(formatted, e);
            }
            props.onBlur?.(e);
          }}

          onKeyDown={(e) => {
            if (e.key === "Enter") {
              (e.target as HTMLInputElement).blur();
            }

            props.onKeyDown?.(e);
          }}          
            className={clsx(
            "w-full rounded-xl transition-all duration-200",
            "text-slate-900 dark:text-slate-100 " +
            "placeholder:text-slate-400 dark:placeholder:text-slate-500",
            "focus:outline-none focus:ring-2 focus:ring-primary/30 " +
            "focus:border-primary dark:focus:border-primary",
            sizeMap[size],
            variantMap[variant],
            prefix || iconLeft || icon ? "pl-10" : "pl-3",
            suffix || iconRight || isPassword || clearable ? "pr-14" : "pr-3",
            disabled && "opacity-60 cursor-not-allowed",
            readOnly &&
            "bg-slate-100/70 dark:bg-slate-800/60 border-dashed",
            error && "border-red-500 focus:ring-red-500/40",
            className
          )}
        />

        {suffix && <span className="absolute right-3 text-gray-400 text-sm">{suffix}</span>}

        {clearable && finalValue && !isPassword && (
          <button
            type="button"
            onClick={() => handleChange({ target: { value: "" } } as any)}
            className="absolute right-3 text-gray-400 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 text-gray-400 hover:text-primary"
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}

        {loading && (
          <div className="absolute right-3 animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
        )}
      </div>

      {helperText && !error && (
        <p className="text-xs text-gray-400 dark:text-slate-500">{helperText}</p>
      )}
      {error && <p className="text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
}