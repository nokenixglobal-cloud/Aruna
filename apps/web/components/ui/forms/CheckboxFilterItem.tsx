//==============================================================
// D:\aruna\apps\web\components\ui\forms\CheckboxFilterItem.tsx
//==============================================================

"use client";

import clsx from "clsx";
import { useEffect, useRef, type ReactNode } from "react";

interface CheckboxFilterItemProps {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;

  checked: boolean;
  onChange: (checked: boolean) => void;

  indeterminate?: boolean; // ✅ Tambahan untuk parent sync

  disabled?: boolean;
  error?: string;

  size?: "sm" | "md";
  variant?: "default" | "card" | "soft";
  fullWidth?: boolean;

  badge?: {
    label: string;
    tone?: "success" | "warning" | "danger" | "info" | "neutral";
  };
}

export default function CheckboxFilterItem({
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
  const checkboxRef = useRef<HTMLInputElement>(null);

  // ✅ Indeterminate support
  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const toneMap = {
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
    info: "bg-sky-100 text-sky-700",
    neutral: "bg-slate-100 text-slate-600",
  };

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

  const variantMap = {
    default: "",
    soft: checked
      ? "bg-emerald-50 dark:bg-emerald-900/20"
      : "hover:bg-slate-100 dark:hover:bg-slate-800/60",
    card: clsx(
      "border rounded-xl transition-all duration-200",
      checked
        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 shadow-sm"
        : "border-slate-200 bg-slate-100 dark:bg-slate-800/40 dark:border-slate-700 opacity-80 hover:opacity-100"
    ),
  };

  return (
    <div className={clsx(fullWidth && "w-full", "space-y-1")}>
      <label
        className={clsx(
          "flex items-start gap-3 select-none transition-all rounded-xl",
          sizeMap[size].container,
          variantMap[variant],
          disabled
            ? "opacity-50 cursor-not-allowed"
            : "cursor-pointer"
        )}
      >
        <input
          ref={checkboxRef}
          type="checkbox"
          checked={!!checked}
          disabled={disabled}
          onChange={(e) => !disabled && onChange(e.target.checked)}
          className={clsx(
            sizeMap[size].checkbox,
            "rounded border-slate-300 dark:border-slate-600",
            "accent-emerald-600 dark:accent-emerald-500",
            "focus:ring-2 focus:ring-emerald-500 focus:ring-offset-0",
            "dark:bg-slate-900 mt-1"
          )}
        />

        <div className="flex-1 space-y-1">

          <div className="flex items-center gap-2 flex-wrap">

            {icon && (
              <div className="text-slate-500 dark:text-slate-400">
                {icon}
              </div>
            )}

            <span
              className={clsx(
                sizeMap[size].text,
                disabled
                  ? "text-slate-400 dark:text-slate-500"
                  : "text-slate-800 dark:text-slate-100 font-medium"
              )}
            >
              {label}
            </span>

            {badge && (
              <span
                className={clsx(
                  "px-2 py-0.5 text-xs rounded-full font-medium",
                  toneMap[badge.tone || "neutral"]
                )}
              >
                {badge.label}
              </span>
            )}

          </div>

          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>
      </label>

      {error && (
        <p className="text-xs text-rose-600">{error}</p>
      )}
    </div>
  );
}