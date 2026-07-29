//========================================================
// D:\aruna\apps\web\components\ui\forms\SelectPremium.tsx
//========================================================
"use client";

import { createPortal } from "react-dom";
import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  CSSProperties,
} from "react";
import { ChevronDown, Check, Plus } from "lucide-react";
import { useRouter } from "next/navigation";

type Option = {
  label: string;
  value: string;
};

type Props = {
  label?: string;
  value?: string;
  options?: Option[];
  required?: boolean;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  onChange?: (value: string) => void;

  /* add button inside field */
  showAddButton?: boolean;
  addHref?: string;
  onAddClick?: () => void;
};

export default function SelectPremium({
  label,
  value,
  options = [],
  required,
  disabled,
  error,
  placeholder = "Pilih...",
  onChange,

  showAddButton = false,
  addHref,
  onAddClick,
}: Props) {
  const router = useRouter();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [style, setStyle] = useState<CSSProperties>({});

  const filteredOptions = options.filter(
    (o) =>
      o &&
      o.value !== null &&
      o.value !== undefined &&
      String(o.value).trim() !== ""
  );

  const selected = filteredOptions.find(
    (o) => String(o.value) === String(value ?? "")
  );

  useEffect(() => setMounted(true), []);

  /* ===============================================
     POSITION
  =============================================== */
  const updatePosition = () => {
    if (!wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();

    setStyle({
      position: "fixed",
      top: rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
    });
  };

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  /* ===============================================
     OUTSIDE CLICK
  =============================================== */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        !wrapperRef.current?.contains(target) &&
        !listRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  /* ===============================================
     OPEN INIT
  =============================================== */
  useEffect(() => {
    if (!open) return;

    const idx = filteredOptions.findIndex(
      (o) => String(o.value) === String(value ?? "")
    );

    setHighlightIndex(idx >= 0 ? idx : 0);

    setTimeout(() => listRef.current?.focus(), 10);
  }, [open, value, filteredOptions]);

  /* ===============================================
     AUTO SCROLL
  =============================================== */
  useEffect(() => {
    if (highlightIndex < 0) return;

    const el = listRef.current?.children[
      highlightIndex
    ] as HTMLElement;

    el?.scrollIntoView({
      block: "nearest",
    });
  }, [highlightIndex]);

  /* ===============================================
     KEYBOARD
  =============================================== */
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();

      setHighlightIndex((prev) =>
        prev >= filteredOptions.length - 1 ? 0 : prev + 1
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();

      setHighlightIndex((prev) =>
        prev <= 0 ? filteredOptions.length - 1 : prev - 1
      );
    }

    if (e.key === "Enter") {
      e.preventDefault();

      if (filteredOptions[highlightIndex]) {
        onChange?.(
          String(filteredOptions[highlightIndex].value)
        );
        setOpen(false);
      }
    }

    if (e.key === "Escape") {
      setOpen(false);
    }
  };

  /* ===============================================
     ADD CLICK
  =============================================== */
  const handleAdd = (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();

    if (disabled) return;

    if (onAddClick) {
      onAddClick();
      return;
    }

    if (addHref) {
      router.push(addHref);
    }
  };

  return (
    <div ref={wrapperRef} className="w-full space-y-1">
      {/* LABEL */}
      {label && (
        <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">
          {label}{" "}
          {required && (
            <span className="text-xs italic text-teal-500">
              (wajib isi)
            </span>
          )}
        </label>
      )}

      {/* FIELD */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`
          relative w-full h-11 rounded-xl border
          bg-white text-gray-900
          dark:bg-slate-900 dark:text-gray-100
          border-gray-200 dark:border-slate-700
          transition-all duration-200
          hover:border-primary/50
          ${disabled ? "opacity-60 cursor-not-allowed" : ""}
          ${error ? "border-red-500" : ""}
        `}
      >
        {/* TEXT */}
        <div className="h-full flex items-center text-sm px-3 pr-24 text-left">
          <span
            className={`truncate ${
              !selected ? "text-gray-400" : ""
            }`}
          >
            {selected?.label || placeholder}
          </span>
        </div>

        {/* RIGHT SIDE */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-2 pointer-events-none">
          {/* CHEVRON */}
          <div className="h-8 w-8 flex items-center justify-center text-gray-500">
            <ChevronDown
              size={16}
              className={`transition-transform duration-300 ${
                open ? "rotate-180" : ""
              }`}
            />
          </div>

          {/* PLUS */}
          {showAddButton && (
            <div
              role="button"
              tabIndex={0}
              onClick={(e) => handleAdd(e as any)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  handleAdd(e as any);
                }
              }}
              className="
                pointer-events-auto
                h-8 w-8 flex items-center justify-center
                text-gray-500 hover:text-primary
                cursor-pointer
                transition-all duration-200
              "
            >
              <Plus size={16} />
            </div>
          )}
        </div>
      </button>

      {/* DROPDOWN */}
      {open &&
        mounted &&
        createPortal(
          <div
            style={style}
            className="
              rounded-2xl border shadow-2xl overflow-hidden
              bg-white text-gray-900
              dark:bg-slate-900 dark:text-gray-100
              border-gray-200 dark:border-slate-700
            "
          >
            <div
              ref={listRef}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              className="max-h-64 overflow-auto outline-none p-1"
            >
              {filteredOptions.length === 0 && (
                <div className="px-3 py-2 text-sm text-gray-400">
                  Tidak ada data
                </div>
              )}

              {filteredOptions.map((item, i) => {
                const isSelected =
                  String(item.value) === String(value ?? "");

                const isHighlighted =
                  i === highlightIndex;

                return (
                  <button
                    key={`${item.value}-${i}`}
                    type="button"
                    onClick={() => {
                      onChange?.(String(item.value));
                      setOpen(false);
                    }}
                    className={`
                      w-full rounded-xl px-3 py-2 text-sm text-left
                      flex items-center justify-between
                      transition-all duration-150
                      ${
                        isHighlighted
                          ? "bg-primary/10"
                          : ""
                      }
                      ${
                        isSelected
                          ? "font-semibold text-primary"
                          : ""
                      }
                      hover:bg-gray-100
                      dark:hover:bg-slate-800
                    `}
                  >
                    <span>{item.label}</span>

                    {isSelected && (
                      <Check size={14} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}

      {/* ERROR */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}