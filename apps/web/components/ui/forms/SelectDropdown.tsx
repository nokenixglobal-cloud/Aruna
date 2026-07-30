//================================================
// apps\web\components\ui\forms\SelectDropdown.tsx
//================================================

"use client";

import { useEffect, useRef, useState, ReactNode } from "react";
import { ChevronDown, Check } from "lucide-react";
import clsx from "clsx";
import { createPortal } from "react-dom";

type Option = {
  value: string;
  label: string;
};

type Props = {
  label?: string;
  placeholder?: string;

  /** ICON */
  icon?: ReactNode;

  /** CONTROLLED (LAMA) */
  value?: string | string[];
  defaultValue?: string | string[];
  onChange?: (value: string | string[]) => void;

  /** DATA */
  options?: Option[];
  items?: any[];
  valueKey?: string;
  labelKey?: string;

  multiple?: boolean;
  disabled?: boolean;
  required?: boolean;  

  className?: string;
};

export default function SelectDropdown({
  label,
  placeholder = "Pilih",

  icon,

  value,
  defaultValue,
  options,
  items,
  valueKey = "value",
  labelKey = "label",
  onChange,
  multiple,
  disabled,
  required,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });

  /** 🔥 INTERNAL STATE (BARU, TIDAK MERUSAK LAMA) */
  const [internalValue, setInternalValue] = useState(
    value ?? defaultValue ?? ""
  );

  const btnRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    } else if (defaultValue !== undefined) {
      setInternalValue(defaultValue);
    }
  }, [value, defaultValue]);

  const currentValue = value !== undefined ? value : internalValue;

  /** DATA SOURCE */
  const data: any[] = (
    Array.isArray(items)
      ? items
      : Array.isArray(options)
      ? options
      : []
  ).filter(
    (o) => o && o[labelKey] !== undefined && o[labelKey] !== null && o[labelKey] !== ""
  );

  const [active, setActive] = useState<any>(null);

  useEffect(() => {
    if (
      Array.isArray(currentValue) ||
      currentValue === undefined ||
      currentValue === ""
    ) {
      setActive(null);
      return;
    }

    const found = data.find(
      (o) => String(o[valueKey]) === String(currentValue)
    );

    setActive(found || null);
  }, [currentValue, data, valueKey]);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setPos({
      top: rect.bottom + 8 + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || dropdownRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [open]);

    const updateValue = (val: string | string[]) => {
      if (onChange) onChange(val ?? "");
      else setInternalValue(val ?? "");
    };

  return (
    <div className={clsx("relative w-full", className)}>
      {label && (
        <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* BUTTON (STYLE LAMA TETAP) */}
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={clsx(
          `
          w-full flex items-center justify-between
          px-5 py-3 rounded-2xl
          text-sm font-semibold tracking-wide
          transition-all duration-200

          bg-white text-gray-900
          border border-gray-300 shadow-sm
          focus:outline-none focus:ring-2 focus:ring-slate-400

          dark:bg-[#0f172a]
          dark:text-gray-100
          dark:border-gray-700
          dark:focus:ring-slate-600
          `,
          !disabled &&
            `
            hover:shadow-md hover:border-slate-400
            hover:bg-gradient-to-r
            hover:from-slate-50 hover:via-indigo-50/40 hover:to-cyan-50/30

            dark:hover:border-slate-500
            dark:hover:bg-gradient-to-r
            dark:hover:from-slate-800/60
            dark:hover:via-indigo-800/30
            dark:hover:to-cyan-800/20
          `,
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
          <div className="flex items-center gap-2 flex-1 overflow-hidden">

            {icon && (
              <span className="text-slate-500 dark:text-slate-400">
                {icon}
              </span>
            )}

            <span className="truncate">
              {active ? active[labelKey] : placeholder}
            </span>

          </div>

          <ChevronDown
          className={clsx(
            "w-5 h-5 ml-4 transition-transform duration-200 opacity-70",
            open && "rotate-180"
          )}
        />
      </button>

      {/* DROPDOWN (STYLE LAMA TETAP) */}
      {mounted && open &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{
              position: "absolute",
              top: pos.top,
              left: pos.left,
              width: pos.width,
              zIndex: 9999,
            }}
            className={clsx(`
              rounded-2xl border overflow-hidden
              shadow-2xl
              max-h-[320px] overflow-y-auto
              animate-in fade-in zoom-in-95 duration-150

              bg-white border-gray-200
              dark:bg-[#020617]
              dark:border-gray-700
            `)}
          >
            {data.map((opt: any, idx: number) => {
              const optValue = String(opt[valueKey]);
              const optLabel = opt[labelKey];

              const selected = Array.isArray(currentValue)
                ? currentValue.map(String).includes(optValue)
                : String(optValue) === String(currentValue);

              return (
                <button
                  key={`${optValue}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (multiple) {
                      const next = Array.isArray(currentValue)
                        ? currentValue.includes(optValue)
                          ? currentValue.filter(v => v !== optValue)
                          : [...currentValue, optValue]
                        : [optValue];
                      updateValue(next);
                    } else {
                      updateValue(optValue);
                      setOpen(false);
                    }
                  }}
                  className={clsx(
                    `
                    w-full flex items-center justify-between
                    px-5 py-3 text-sm
                    transition-all duration-150

                    text-gray-700
                    hover:text-gray-900
                    hover:bg-gradient-to-r
                    hover:from-slate-100 hover:via-indigo-100/40 hover:to-cyan-100/30

                    dark:text-gray-200
                    dark:hover:text-white
                    dark:hover:bg-gradient-to-r
                    dark:hover:from-slate-700/40
                    dark:hover:via-indigo-700/30
                    dark:hover:to-cyan-700/20
                    `,
                    selected &&
                      `
                      font-semibold
                      bg-gradient-to-r
                      from-slate-200 via-indigo-200/50 to-cyan-200/40
                      text-slate-900

                      dark:from-slate-600/40
                      dark:via-indigo-600/40
                      dark:to-cyan-600/30
                      dark:text-white
                      `
                  )}
                >
                  <span>{optLabel}</span>
                  {selected && (
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-300" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
