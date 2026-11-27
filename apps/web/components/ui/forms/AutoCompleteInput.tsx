//===================================================
// apps/web/components/ui/forms/AutoCompleteInput.tsx
//===================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
  useLayoutEffect,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Loader2, Check } from "lucide-react";
import clsx from "clsx";

export type AutoCompleteItem =
  Record<string, any>;

type Props<T extends AutoCompleteItem> = {
  label?: string;
  placeholder?: string;
  icon?: ReactNode;
  value?: string | null;
  displayValue?: string;

  options?: T[];
  mode?: "fetch" | "local";

  fetchUrl?: string;
  valueKey: keyof T;
  labelKey: keyof T;

  renderItem?: (
    item: T,
    active: boolean,
    selected: boolean,
  ) => React.ReactNode;

  searchKeys?: (keyof T)[];

  disabled?: boolean;
  minLength?: number;

  onChange: (
    value: string | undefined,
    item?: T,
  ) => void;

  onFocus?: () => void;
  onSelect?: (item: T) => void;
};

export default function AutoCompleteInput<
  T extends AutoCompleteItem
>({
  label,
  placeholder = "Ketik di sini...",
  icon,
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

  // =====================================================
  // REFS
  // =====================================================

  const inputRef =
    useRef<HTMLInputElement>(null);

  const anchorRef =
    useRef<HTMLDivElement>(null);

  const listRef =
    useRef<HTMLDivElement>(null);

  // =====================================================
  // STATE
  // =====================================================

  const [mounted, setMounted] =
    useState(false);

  const [input, setInput] =
    useState(displayValue || "");

  const [allItems, setAllItems] =
    useState<T[]>([]);

  const [filtered, setFiltered] =
    useState<T[]>([]);

  const [open, setOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [activeIndex, setActiveIndex] =
    useState(-1);

  // =====================================================
  // MOUNT
  // =====================================================

  useEffect(() => {
    setMounted(true);
  }, []);

  // =====================================================
  // CLICK OUTSIDE
  // =====================================================

  useEffect(() => {
    if (!open) return;

    const handler = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      if (
        inputRef.current?.contains(
          target,
        ) ||
        listRef.current?.contains(
          target,
        )
      ) {
        return;
      }

      setOpen(false);
    };

    document.addEventListener(
      "mousedown",
      handler,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handler,
      );
    };
  }, [open]);

  // =====================================================
  // LOAD DATA
  // =====================================================

  useEffect(() => {
    if (disabled) return;

    // ---------------------------------------------------
    // LOCAL
    // ---------------------------------------------------

    if (
      mode === "local" &&
      options
    ) {
      setAllItems(options);
      return;
    }

    // ---------------------------------------------------
    // FETCH
    // ---------------------------------------------------

    if (!fetchUrl) {
      setAllItems([]);
      return;
    }

    let mountedRequest = true;

    setLoading(true);

    fetch(fetchUrl, {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(
            "Gagal mengambil data.",
          );
        }

        return res.json();
      })
      .then((res) => {
        if (!mountedRequest) return;

        const data =
          Array.isArray(res?.items)
            ? res.items
            : Array.isArray(res?.data)
              ? res.data
              : Array.isArray(res)
                ? res
                : [];

        setAllItems(data);

        // -----------------------------------------------
        // RESTORE SELECTED VALUE
        // -----------------------------------------------

        if (value) {
          const found =
            data.find(
              (item: T) =>
                String(
                  item[valueKey],
                ) ===
                String(value),
            );

          if (found) {
            setInput(
              String(
                found[labelKey] ?? "",
              ),
            );
          }
        }
      })
      .catch(() => {
        if (!mountedRequest) return;

        setAllItems([]);
      })
      .finally(() => {
        if (mountedRequest) {
          setLoading(false);
        }
      });

    return () => {
      mountedRequest = false;
    };
  }, [
    fetchUrl,
    disabled,
    mode,
    options,
    value,
    valueKey,
    labelKey,
  ]);

  // =====================================================
  // SYNC LOCAL OPTIONS
  // =====================================================

  useEffect(() => {
    if (
      mode === "local" &&
      options
    ) {
      setAllItems(options);
    }
  }, [
    options,
    mode,
  ]);

  // =====================================================
  // SYNC INPUT WITH VALUE
  // =====================================================

  useEffect(() => {
    if (!value) {
      setInput("");
      return;
    }

    if (!allItems.length) {
      return;
    }

    const found =
      allItems.find(
        (item) =>
          String(
            item[valueKey],
          ) === String(value),
      );

    if (found) {
      setInput(
        String(
          found[labelKey] ?? "",
        ),
      );
    }
  }, [
    value,
    allItems,
    valueKey,
    labelKey,
  ]);

  // =====================================================
  // DISPLAY VALUE
  // =====================================================

  useEffect(() => {
    if (
      displayValue !== undefined &&
      !value
    ) {
      setInput(displayValue);
    }
  }, [
    displayValue,
    value,
  ]);

  // =====================================================
  // FILTER
  // =====================================================

  useEffect(() => {
    if (!allItems.length) {
      setFiltered([]);
      setActiveIndex(-1);
      return;
    }

    if (input.length < minLength) {
      setFiltered(allItems);
      setActiveIndex(
        allItems.length > 0
          ? 0
          : -1,
      );
      return;
    }

    const keyword =
      input.toLowerCase();

    const result =
      allItems.filter(
        (item) => {

          if (
            !searchKeys ||
            searchKeys.length === 0
          ) {
            return String(
              item?.[labelKey] ?? "",
            )
              .toLowerCase()
              .includes(keyword);
          }

          return searchKeys.some(
            (key) =>
              String(
                item?.[key] ?? "",
              )
                .toLowerCase()
                .includes(keyword),
          );
        },
      );

    setFiltered(result);

    setActiveIndex(
      result.length > 0
        ? 0
        : -1,
    );
  }, [
    input,
    allItems,
    labelKey,
    minLength,
    searchKeys,
  ]);

  // =====================================================
  // SCROLL ACTIVE ITEM
  // =====================================================

  useLayoutEffect(() => {
    if (activeIndex < 0) {
      return;
    }

    const element =
      listRef.current
        ?.children[
          activeIndex
        ] as HTMLElement | undefined;

    element?.scrollIntoView({
      block: "nearest",
    });
  }, [activeIndex]);

  // =====================================================
  // SELECT ITEM
  // =====================================================

  const selectItem = (
    item: T,
  ) => {
    const selectedValue =
      String(
        item[valueKey],
      );

    const selectedLabel =
      String(
        item[labelKey] ?? "",
      );

    setInput(
      selectedLabel,
    );

    onChange(
      selectedValue,
      item,
    );

    onSelect?.(item);

    setOpen(false);
  };

  // =====================================================
  // KEYBOARD
  // =====================================================

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (!open) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex(
        (current) => {
          if (!filtered.length) {
            return -1;
          }

          if (current < 0) {
            return 0;
          }

          return Math.min(
            current + 1,
            filtered.length - 1,
          );
        },
      );

      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex(
        (current) => {
          if (!filtered.length) {
            return -1;
          }

          if (current <= 0) {
            return filtered.length - 1;
          }

          return current - 1;
        },
      );

      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (
        activeIndex >= 0 &&
        filtered[activeIndex]
      ) {
        selectItem(
          filtered[activeIndex],
        );
      }

      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <>
      <div className="relative w-full">

        {/* =================================================
            LABEL
        ================================================= */}

        {label && (
          <label
            className="
              mb-1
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
            INPUT
        ================================================= */}

        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-[var(--text-soft)]">
            {icon}
          </span>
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

            setActiveIndex(
              allItems.length > 0
                ? 0
                : -1,
            );

            setOpen(true);
          }}

          onChange={(event) => {
            const nextValue =
              event.target.value;

            setInput(nextValue);
            setOpen(true);

            onChange(undefined);
          }}

          onKeyDown={
            handleKeyDown
          }

          onBlur={() => {
            if (!value) {
              setInput("");
            }
          }}

          className={clsx(
            `
            h-11
            w-full
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface)]
            text-sm
            text-[var(--fg)]
            outline-none
            transition-all
            duration-200
            placeholder:text-[var(--text-soft)]
            hover:border-[var(--brand-primary-hover)]
            focus:border-[var(--brand-primary)]
            focus:ring-2
            focus:ring-[var(--brand-primary-soft)]
            disabled:cursor-not-allowed
            disabled:opacity-60
            `,
            icon ? "pl-10 pr-4" : "px-4",
          )}
        />

        {/* =================================================
            PORTAL ANCHOR
        ================================================= */}

        <div
          ref={anchorRef}
          className="
            relative
            h-0
            w-full
          "
        />

      </div>


      {/* ===================================================
          DROPDOWN PORTAL
      =================================================== */}

      {mounted &&
        open &&
        anchorRef.current &&
        createPortal(

          <div
            style={{
              position: "absolute",

              top:
                anchorRef.current.getBoundingClientRect()
                  .bottom +
                window.scrollY,

              left:
                anchorRef.current.getBoundingClientRect()
                  .left +
                window.scrollX,

              width:
                anchorRef.current.getBoundingClientRect()
                  .width,
            }}

            className="
              z-[9999]
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-2xl
              backdrop-blur-xl
            "
          >

            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (

              <div
                className="
                  flex
                  items-center
                  justify-center
                  gap-2
                  py-4
                  text-sm
                  text-[var(--text-soft)]
                "
              >
                <Loader2
                  className="
                    h-5
                    w-5
                    animate-spin
                    text-[var(--brand-primary)]
                  "
                />

                <span>
                  Memuat data...
                </span>
              </div>

            ) : (

              <div
                ref={listRef}
                className="
                  max-h-64
                  overflow-y-auto
                  p-1.5
                "
              >

                {/* =================================================
                    EMPTY
                ================================================= */}

                {filtered.length === 0 ? (

                  <div
                    className="
                      px-4
                      py-6
                      text-center
                      text-sm
                      text-[var(--text-soft)]
                    "
                  >
                    Data tidak ditemukan.
                  </div>

                ) : (

                  filtered.map(
                    (item, index) => {

                      const active =
                        index ===
                        activeIndex;

                      const selected =
                        String(
                          item[valueKey],
                        ) ===
                        String(value);

                      return (
                        <div
                          key={`${String(
                            item[valueKey],
                          )}-${index}`}

                          onMouseEnter={() =>
                            setActiveIndex(
                              index,
                            )
                          }

                          onMouseDown={(event) =>
                            event.preventDefault()
                          }

                          onClick={() =>
                            selectItem(item)
                          }

                          className={clsx(
                            `
                              flex
                              cursor-pointer
                              items-center
                              justify-between
                              gap-3
                              rounded-xl
                              px-4
                              py-2.5
                              text-sm
                              transition-colors
                              duration-150
                            `,

                            active
                              ? `
                                bg-[var(--brand-primary-soft)]
                                text-[var(--brand-primary)]
                              `
                              : `
                                hover:bg-[var(--brand-primary-soft)]
                              `,

                            selected &&
                              "font-semibold",
                          )}
                        >

                          <div className="min-w-0 flex-1">

                            {renderItem ? (

                              renderItem(
                                item,
                                active,
                                selected,
                              )

                            ) : (

                              <span className="block truncate">
                                {String(
                                  item[
                                    labelKey
                                  ],
                                )}
                              </span>

                            )}

                          </div>


                          {selected && (
                            <Check
                              className="
                                h-4
                                w-4
                                shrink-0
                                text-[var(--brand-primary)]
                              "
                            />
                          )}

                        </div>
                      );
                    },
                  )

                )}

              </div>
            )}

          </div>,

          document.body,
        )}
    </>
  );
}
