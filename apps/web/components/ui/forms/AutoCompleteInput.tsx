//===================================================
// apps\web\components\ui\forms\AutoCompleteInput.tsx
//===================================================

"use client";

import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Loader2, Check } from "lucide-react";
import clsx from "clsx";

export type AutoCompleteItem = Record<string, any>;

type Props<T extends AutoCompleteItem> = {
  label?: string;
  placeholder?: string;
  value?: string | null;
  displayValue?: string;

  options?: T[];
  mode?: "fetch" | "local";

  fetchUrl?: string;
  valueKey: keyof T;
  labelKey: keyof T;

  /* 🔥 WAJIB ADA */
  renderItem?: (item: T, active: boolean, selected: boolean) => React.ReactNode;
  searchKeys?: (keyof T)[];

  disabled?: boolean;
  minLength?: number;

  onChange: (value: string | undefined, item?: T) => void;
  onFocus?: () => void;
  onSelect?: (item: T) => void;
};

export default function AutoCompleteInput<T extends AutoCompleteItem>({
  label,
  placeholder = "Ketik di sini...",
  value,
  displayValue,

  options,
  mode = "fetch",

  fetchUrl,
  valueKey,
  labelKey,

  renderItem,   
  searchKeys, 

  disabled,
  minLength = 0,
  onChange,
  onFocus,
  onSelect,
}: Props<T>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);
  const [input, setInput] = useState(displayValue || "");
  const [allItems, setAllItems] = useState<T[]>([]);
  const [filtered, setFiltered] = useState<T[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  useEffect(() => setMounted(true), []);

  /* ================= CLICK OUTSIDE ================= */
  useEffect(() => {
    if (!open) return;

    const handler = (e: MouseEvent) => {
      const t = e.target as Node;
      if (
        inputRef.current?.contains(t) ||
        listRef.current?.contains(t)
      ) return;

      setOpen(false);
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  /* ================= LOAD DATA ================= */
  useEffect(() => {
    if (disabled) return;

    // 🔥 MODE LOCAL (OPTIONS)
    if (mode === "local" && options) {
      setAllItems(options);
      return;
    }

    // 🔥 MODE FETCH (DEFAULT - BACKWARD COMPATIBLE)
    if (!fetchUrl) return;

    setLoading(true);
    fetch(fetchUrl, { credentials: "include", cache: "no-store" })
      .then(res => res.json())
      .then((res) => {
        const data = Array.isArray(res?.items)
          ? res.items
          : Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];

        setAllItems(data);

        if (value) {
          const found = data.find(
            (i: any) => String(i[valueKey]) === String(value)
          );

          if (found) {
            setInput(String(found[labelKey] ?? ""));
          }
        }
      })
      .finally(() => setLoading(false));
  }, [fetchUrl, disabled, mode, options]);

  /* ================= SYNC OPTIONS (WAJIB) ================= */
  useEffect(() => {
    if (mode === "local" && options) {
      setAllItems(options);
    }
  }, [options, mode]);

  /* ================= SYNC INPUT ================= */
  useEffect(() => {
    if (!value) {
      setInput("");
      return;
    }

    if (!allItems.length) return;

    const found = allItems.find(
      (i) => String(i[valueKey]) === String(value)
    );

    if (found) {
      setInput(String(found[labelKey] ?? ""));
    }
  }, [value, allItems, valueKey, labelKey]);

  /* ================= FILTER ================= */
  useEffect(() => {
    if (allItems.length === 0) {
      setFiltered([]);
      setActiveIndex(-1);
      return;
    }

    if (input.length < minLength) {
      setFiltered(allItems);
      setActiveIndex(0);
      return;
    }

    const key = input.toLowerCase();

    const f = allItems.filter((i) => {
      if (!searchKeys || searchKeys.length === 0) {
        return String(i?.[labelKey] ?? "").toLowerCase().includes(key);
      }

      return searchKeys.some((k) =>
        String(i?.[k] ?? "").toLowerCase().includes(key)
      );
    });

    setFiltered(f);
    setActiveIndex(f.length > 0 ? 0 : -1);
  }, [input, allItems, labelKey, minLength]);

  /* ================= SCROLL ================= */
  useLayoutEffect(() => {
    if (activeIndex < 0) return;
    const el = listRef.current?.children[activeIndex] as HTMLElement;
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const selectItem = (item: T) => {
    setInput(String(item[labelKey]));
    onChange(String(item[valueKey]), item);
    if (onSelect) onSelect(item);
    setOpen(false);
  };

  return (
    <>
      <div className="relative w-full">
        {label && (
          <label className="block text-sm font-medium mb-1 text-muted-foreground">
            {label}
          </label>
        )}

        <input
          ref={inputRef}
          type="text"
          inputMode="search"

          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}

          disabled={disabled}
          value={input}
          placeholder={placeholder}

          onFocus={() => {
            onFocus?.();

            if (disabled) return;

            setFiltered(allItems);
            setActiveIndex(allItems.length > 0 ? 0 : -1);
            setOpen(true);
          }}

          onChange={e => {
            const val = e.target.value;
            setInput(val);
            setOpen(true);
            onChange(undefined);
          }}

          onKeyDown={e => {
            if (!open) return;

            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex(i =>
                i < 0 ? 0 : Math.min(i + 1, filtered.length - 1)
              );
            }

            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex(i =>
                i <= 0 ? filtered.length - 1 : i - 1
              );
            }

            if (e.key === "Enter") {
              e.preventDefault();
              if (activeIndex >= 0) {
                selectItem(filtered[activeIndex]);
              }
            }

            if (e.key === "Escape") {
              setOpen(false);
            }
          }}

          onBlur={() => {
            if (!value) setInput("");
          }}

          className="w-full h-11 px-4 rounded-xl text-sm
                     bg-white/70 dark:bg-neutral-900/70
                     border border-neutral-300 dark:border-neutral-700
                     focus:outline-none focus:ring-2 focus:ring-primary/50"
        />

        <div ref={anchorRef} className="relative h-0 w-full" />
      </div>

      {mounted && open && anchorRef.current &&
        createPortal(
          <div
            style={{
              position: "absolute",
              top: anchorRef.current.getBoundingClientRect().top + window.scrollY,
              left: anchorRef.current.getBoundingClientRect().left + window.scrollX,
              width: anchorRef.current.getBoundingClientRect().width,
            }}
            className="z-[9999] rounded-2xl shadow-2xl
                       bg-white dark:bg-neutral-900
                       border border-neutral-200 dark:border-neutral-700"
          >
            {loading ? (
              <div className="py-4 flex justify-center text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
              </div>
            ) : (
              <div ref={listRef} className="max-h-64 overflow-y-auto">
                {filtered.map((item, i) => {
                  const active = i === activeIndex;
                  const selected = String(item[valueKey]) === value;

                  return (
                    <div
                      key={`${String(item[valueKey])}-${i}`}
                      onMouseEnter={() => setActiveIndex(i)}
                      onMouseDown={e => e.preventDefault()}
                      onClick={() => selectItem(item)}
                      className={clsx(
                        "px-4 py-2.5 text-sm cursor-pointer flex justify-between",
                        active
                          ? "bg-primary/20"
                          : "hover:bg-primary/10",
                        selected && "font-medium"
                      )}
                    >
                      {renderItem ? (
                        renderItem(item, active, selected)
                      ) : (
                        <span>{String(item[labelKey])}</span>
                      )}
                      {selected && <Check className="w-4 h-4" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}