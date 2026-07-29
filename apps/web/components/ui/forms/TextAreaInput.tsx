//========================================================
// ARUNA TITAN – TextAreaInput (Ultimate)
// D:\aruna\apps\web\components\ui\forms\TextAreaInput.tsx
//========================================================

"use client";

import { ChangeEvent, ReactNode } from "react";
import clsx from "clsx";

type Props = {
  label?: string;
  value?: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;

  iconLeft?: ReactNode;
  iconRight?: ReactNode;

  onChange?: (value: string) => void;
  className?: string;
};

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
  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  const isControlled = value !== undefined;

  return (
    <div className="space-y-1">
      {label && (
        <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          {label}
          {required && (
            <span className="ml-1 text-xs italic text-teal-500">
              (wajib isi)
            </span>
          )}
        </label>
      )}

      <div className="relative">
        {iconLeft && (
          <span className="absolute left-3 top-3 text-gray-400 pointer-events-none">
            {iconLeft}
          </span>
        )}

        <textarea
          value={isControlled ? value : undefined}
          defaultValue={!isControlled ? value : undefined}
          rows={rows}
          placeholder={placeholder}
          disabled={disabled}
          onChange={handleChange}
          className={clsx(
            "w-full rounded-xl text-sm resize-none border bg-white dark:bg-slate-900",
            "text-gray-900 dark:text-slate-100",
            "placeholder-gray-400 dark:placeholder-slate-500",
            "border-gray-200 dark:border-slate-700",
            "focus:outline-none focus:ring-2 focus:ring-primary/40 transition",
            iconLeft ? "pl-10 pr-3 py-2" : "px-3 py-2",
            iconRight && "pr-10",
            disabled && "opacity-60 cursor-not-allowed",
            error && "border-red-500/70 focus:ring-red-500/40",
            className
          )}
        />

        {iconRight && (
          <span className="absolute right-3 top-3 text-gray-400">
            {iconRight}
          </span>
        )}
      </div>

      {helperText && !error && (
        <p className="text-xs text-gray-400">{helperText}</p>
      )}

      {error && (
        <p className="text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  );
}
