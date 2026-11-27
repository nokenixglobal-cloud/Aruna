//======================================================
// apps/web/components/ui/forms/SearchableSelect.tsx
//======================================================

"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";

import {
  Check,
  ChevronDown,
  Plus,
  Search,
} from "lucide-react";

import { Command } from "cmdk";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { getIcon } from "@/constants/icons";

import type { LucideIcon } from "lucide-react";

/* =====================================================
   OPTION
===================================================== */

export interface SearchableOption {
  value: string;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
  [key: string]: unknown;
}

/* =====================================================
   CUSTOM OPTION
===================================================== */

export interface SearchableOptionRenderProps {
  option: SearchableOption;
  selected: boolean;
  highlighted: boolean;
}

function renderSearchableIcon(icon: unknown, className: string) {
  if (!icon || typeof icon === "number") {
    return null;
  }

  if (typeof icon === "string") {
    const iconName = icon
      .trim()
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .toLowerCase();
    const Icon = getIcon(iconName);
    return Icon ? <Icon size={18} className={className} /> : null;
  }

  if (React.isValidElement(icon)) {
    return icon;
  }

  const isComponent =
    typeof icon === "function" ||
    (typeof icon === "object" && icon !== null && "$$typeof" in icon);

  if (!isComponent) {
    return null;
  }

  const Icon = icon as React.ElementType<{ size?: number; className?: string }>;
  return <Icon size={18} className={className} />;
}

/* =====================================================
   PROPS
===================================================== */

interface SearchableSelectBaseProps {
  label?: string;
  ariaLabel?: string;
  placeholder?: string;

  icon?: React.ReactNode;

  options?: SearchableOption[];
  items?: any[];

  /**
   * Optional remote data source.
   * Jika diberikan, data akan diambil dari URL ini.
   */
  fetchUrl?: string;

  valueKey?: string;
  labelKey?: string;
  searchKeys?: string[];
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Keep the supplied order instead of sorting labels alphabetically. */
  sortOptions?: boolean;

  disabled?: boolean;
  required?: boolean;

  hideSelectedOption?: boolean;
  hideEmptyOption?: boolean;

  renderOption?: (
    props: SearchableOptionRenderProps,
  ) => React.ReactNode;

  showAddButton?: boolean;
  addHref?: string;
  onAddClick?: () => void;

  error?: string;
  helperText?: string;

  className?: string;
  containerClassName?: string;
}

interface SearchableSelectSingleProps
  extends SearchableSelectBaseProps {
  multiple?: false;

  value?: string | null;
  defaultValue?: string;

  onChange?: (
    value: string,
    item?: any,
  ) => void;
}

interface SearchableSelectMultipleProps
  extends SearchableSelectBaseProps {
  multiple: true;

  value?: string[];
  defaultValue?: string[];

  onChange?: (value: string[]) => void;
}

type SearchableSelectProps =
  | SearchableSelectSingleProps
  | SearchableSelectMultipleProps;

/* =====================================================
   COMPONENT
===================================================== */

export default function SearchableSelect({
  label,
  ariaLabel,
  placeholder = "Pilih data",

  icon,

  value,
  defaultValue,

  onChange,

  options,
  items,
  fetchUrl,

  valueKey = "value",
  labelKey = "label",
  searchKeys = [],
  searchPlaceholder = "Cari...",
  emptyMessage = "Data tidak ditemukan",
  sortOptions = true,

  multiple = false,

  disabled = false,
  required = false,

  hideSelectedOption = false,
  hideEmptyOption = false,

  renderOption,

  showAddButton = false,
  addHref,
  onAddClick,

  error,
  helperText,

  className,
  containerClassName,
}: SearchableSelectProps) {
  const router = useRouter();

  /* ===================================================
     STATE
  =================================================== */

  const [open, setOpen] =
    React.useState(false);

  const [search, setSearch] =
    React.useState("");

  const [fetchedItems, setFetchedItems] =
    React.useState<any[]>([]);

  const [loading, setLoading] =
    React.useState(false);

  const [internalValue, setInternalValue] =
    React.useState<string | string[]>(
      value ??
        defaultValue ??
        (multiple ? [] : ""),
    );

  const [highlightIndex, setHighlightIndex] =
    React.useState(-1);

  /* ===================================================
     REFS
  =================================================== */

  const listRef = React.useRef<HTMLDivElement>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);    
  const scrollYBeforeOpenRef =
  React.useRef(0);

  /* ===================================================
     SYNC CONTROLLED VALUE
  =================================================== */

  React.useEffect(() => {
    if (value !== undefined) {
      setInternalValue(
        value ?? (multiple ? [] : ""),
      );
    }
  }, [value, multiple]);

  /* ===================================================
     CURRENT VALUE
  =================================================== */

  const currentValue =
    value !== undefined
      ? value
      : internalValue;

  /* ===================================================
     FETCH REMOTE DATA
  =================================================== */

  React.useEffect(() => {
    if (!fetchUrl || disabled) {
      setFetchedItems([]);
      setLoading(false);
      return;
    }

    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          fetchUrl,
          {
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            "Gagal mengambil data.",
          );
        }

        const result =
          await response.json();

        if (!active) {
          return;
        }

        const data =
          Array.isArray(result?.items)
            ? result.items
            : Array.isArray(result?.data)
              ? result.data
              : Array.isArray(result)
                ? result
                : [];

        setFetchedItems(data);
      } catch {
        if (active) {
          setFetchedItems([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [
    fetchUrl,
    disabled,
  ]);

  /* ===================================================
     DATA SOURCE
  =================================================== */

  const rawData =
    fetchUrl
      ? fetchedItems
      : Array.isArray(items)
        ? items
        : Array.isArray(options)
          ? options
          : [];

  /* ===================================================
     NORMALIZE DATA
  =================================================== */

  const normalizedOptions =
    React.useMemo<SearchableOption[]>(() => {
      return rawData
        .filter((item) => {
          if (!item) {
            return false;
          }

          const rawValue =
            item[valueKey];

          const rawLabel =
            item[labelKey];

          if (
            hideEmptyOption &&
            String(rawValue ?? "") === ""
          ) {
            return false;
          }

          if (
            rawLabel === undefined ||
            rawLabel === null ||
            rawLabel === ""
          ) {
            return false;
          }

          return true;
        })
        .map((item) => ({
          value: String(
            item[valueKey],
          ),

          label: String(
            item[labelKey],
          ),

          icon: item.icon,

          disabled:
            item.disabled ?? false,

          ...Object.fromEntries(
            searchKeys.map((key) => [
              key,
              item[key] ?? null,
            ]),
          ),
        }));
    }, [
      rawData,
      valueKey,
      labelKey,
      hideEmptyOption,
      searchKeys,
    ]);

  /* ===================================================
     SORT OPTIONS
  =================================================== */

  const sortedOptions =
    React.useMemo(() => {
      if (!sortOptions) return [...normalizedOptions];
      return [...normalizedOptions].sort(
        (a, b) =>
          a.label.localeCompare(
            b.label,
            "id",
            {
              sensitivity: "base",
            },
          ),
      );
    }, [normalizedOptions, sortOptions]);

  /* ===================================================
     SELECTED CHECK
  =================================================== */

  const isSelected = React.useCallback(
    (optionValue: string) => {
      if (Array.isArray(currentValue)) {
        return currentValue
          .map(String)
          .includes(String(optionValue));
      }

      return (
        String(currentValue ?? "") ===
        String(optionValue)
      );
    },
    [currentValue],
  );

  /* ===================================================
     FILTER OPTIONS
  =================================================== */

  const visibleOptions =
    React.useMemo(() => {
      const query =
        search.trim().toLocaleLowerCase("id");

      return sortedOptions.filter((option) => {
        if (
          hideSelectedOption &&
          isSelected(option.value)
        ) {
          return false;
        }

        if (!query) {
          return true;
        }

        return (
          option.label
            .toLocaleLowerCase("id")
            .includes(query) ||
          option.value
            .toLocaleLowerCase("id")
            .includes(query) ||
          searchKeys.some((key) =>
            String(
              (option as any)[key] ?? "",
            )
              .toLocaleLowerCase("id")
              .includes(query),
          )
        );
      });
    }, [
      sortedOptions,
      search,
      hideSelectedOption,
      isSelected,
      searchKeys,
    ]);

  /* ===================================================
     SELECTED OPTIONS
  =================================================== */

  const selectedOptions =
    Array.isArray(currentValue)
      ? sortedOptions.filter((item) =>
          currentValue
            .map(String)
            .includes(item.value),
        )
      : [];

  /* ===================================================
     SELECTED SINGLE OPTION
  =================================================== */

  const selected =
    !Array.isArray(currentValue)
      ? sortedOptions.find(
          (item) =>
            item.value ===
            String(currentValue ?? ""),
        )
      : undefined;

  /* ===================================================
     SELECTED LABEL
  =================================================== */

  const selectedLabel =
    Array.isArray(currentValue)
      ? selectedOptions.length > 0
        ? `${selectedOptions.length} dipilih`
        : placeholder
      : selected?.label ?? placeholder;

  /* ===================================================
     SELECTED ICON
  =================================================== */

  const SelectedIcon =
    selected?.icon;

  /* ===================================================
     UPDATE VALUE
  =================================================== */

  const updateValue = (
    nextValue: string | string[],
  ) => {
    setInternalValue(nextValue);

    if (multiple) {
      if (Array.isArray(nextValue)) {
        (
          onChange as
            | ((value: string[]) => void)
            | undefined
        )?.(nextValue);
      }

      return;
    }

    if (!Array.isArray(nextValue)) {
      const selectedItem =
        rawData.find(
          (item) =>
            String(item?.[valueKey]) ===
            String(nextValue),
        );

      (
        onChange as
          | ((value: string, item?: any) => void)
          | undefined
      )?.(
        nextValue,
        selectedItem,
      );
    }
  };

  /* ===================================================
     SELECT OPTION
  =================================================== */

  const handleSelect = (
    optionValue: string,
  ) => {
    const option =
      sortedOptions.find(
        (item) =>
          item.value === optionValue,
      );

    if (
      !option ||
      option.disabled
    ) {
      return;
    }

    /* ==============================================
       MULTIPLE
    ============================================== */

    if (multiple) {
      const current =
        Array.isArray(currentValue)
          ? currentValue.map(String)
          : [];

      const exists =
        current.includes(optionValue);

      const next = exists
        ? current.filter(
            (item) =>
              item !== optionValue,
          )
        : [
            ...current,
            optionValue,
          ];

      updateValue(next);

      return;
    }

    /* ==============================================
       SINGLE
    ============================================== */

    updateValue(optionValue);

    setSearch("");
    setOpen(false);
  };

  /* ===================================================
     OPEN INITIALIZATION
  =================================================== */

  React.useEffect(() => {
    if (!open) {
      return;
    }

    setSearch("");

    const selectedIndex =
      visibleOptions.findIndex(
        (item) =>
          isSelected(item.value),
      );

    if (selectedIndex >= 0) {
      setHighlightIndex(
        selectedIndex,
      );
    } else {
      const firstEnabledIndex =
        visibleOptions.findIndex(
          (item) =>
            !item.disabled,
        );

      setHighlightIndex(
        firstEnabledIndex,
      );
    }

    const timer =
      window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    open,
    isSelected,
  ]);

  /* ===================================================
     KEEP HIGHLIGHT VALID AFTER SEARCH
  =================================================== */

  React.useEffect(() => {
    if (!open) {
      return;
    }

    if (
      visibleOptions.length === 0
    ) {
      setHighlightIndex(-1);
      return;
    }

    if (
      highlightIndex < 0 ||
      highlightIndex >=
        visibleOptions.length ||
      visibleOptions[highlightIndex]
        ?.disabled
    ) {
      const firstEnabledIndex =
        visibleOptions.findIndex(
          (item) =>
            !item.disabled,
        );

      setHighlightIndex(
        firstEnabledIndex,
      );
    }
  }, [
    visibleOptions,
    highlightIndex,
    open,
  ]);

  /* ===================================================
     AUTO SCROLL HIGHLIGHT
  =================================================== */

  React.useEffect(() => {
    if (
      !open ||
      highlightIndex < 0
    ) {
      return;
    }

    const list =
      listRef.current;

    if (!list) {
      return;
    }

    const element =
      list.querySelector<HTMLElement>(
        `[data-option-index="${highlightIndex}"]`,
      );

    if (!element) {
      return;
    }

    const listRect =
      list.getBoundingClientRect();

    const elementRect =
      element.getBoundingClientRect();

    if (elementRect.top < listRect.top) {
      list.scrollTop -= listRect.top - elementRect.top;
    } else if (elementRect.bottom > listRect.bottom) {
      list.scrollTop += elementRect.bottom - listRect.bottom;
    }
  }, [
    highlightIndex,
    open,
  ]);

  /* ===================================================
     KEYBOARD NAVIGATION
  =================================================== */

  const handleKeyDown = (
    event:
      React.KeyboardEvent<
        HTMLInputElement
      >,
  ) => {
    if (!open) {
      return;
    }

    /* ==============================================
       ARROW DOWN
    ============================================== */

    if (
      event.key ===
      "ArrowDown"
    ) {
      event.preventDefault();
      event.stopPropagation();

      if (
        visibleOptions.length ===
        0
      ) {
        return;
      }

      setHighlightIndex(
        (current) => {
          let next =
            current < 0
              ? 0
              : current + 1;

          while (
            next <
              visibleOptions.length &&
            visibleOptions[next]
              ?.disabled
          ) {
            next++;
          }

          if (
            next >=
            visibleOptions.length
          ) {
            next = 0;

            while (
              next <
                visibleOptions.length &&
              visibleOptions[next]
                ?.disabled
            ) {
              next++;
            }
          }

          return next <
            visibleOptions.length
            ? next
            : -1;
        },
      );

      return;
    }

    /* ==============================================
       ARROW UP
    ============================================== */

    if (
      event.key ===
      "ArrowUp"
    ) {
      event.preventDefault();
      event.stopPropagation();

      if (
        visibleOptions.length ===
        0
      ) {
        return;
      }

      setHighlightIndex(
        (current) => {
          let next =
            current <= 0 ||
            current >=
              visibleOptions.length
              ? visibleOptions.length - 1
              : current - 1;

          while (
            next >= 0 &&
            visibleOptions[next]
              ?.disabled
          ) {
            next--;
          }

          if (next < 0) {
            next =
              visibleOptions.length - 1;

            while (
              next >= 0 &&
              visibleOptions[next]
                ?.disabled
            ) {
              next--;
            }
          }

          return next;
        },
      );

      return;
    }

    /* ==============================================
       ENTER
    ============================================== */

    if (
      event.key ===
      "Enter"
    ) {
      event.preventDefault();
      event.stopPropagation();

      if (
        highlightIndex < 0
      ) {
        return;
      }

      const option =
        visibleOptions[
          highlightIndex
        ];

      if (
        !option ||
        option.disabled
      ) {
        return;
      }

      handleSelect(
        option.value,
      );

      return;
    }

    /* ==============================================
       ESCAPE
    ============================================== */

    if (
      event.key ===
      "Escape"
    ) {
      event.preventDefault();
      event.stopPropagation();

      setOpen(false);
      setSearch("");

      return;
    }

    /* ==============================================
       TAB
    ============================================== */

    if (
      event.key ===
      "Tab"
    ) {
      setOpen(false);
      setSearch("");
    }
  };

  /* ===================================================
     ADD BUTTON
  =================================================== */

  const handleAdd = (
    event:
      React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (disabled) {
      return;
    }

    if (onAddClick) {
      onAddClick();
      return;
    }

    if (addHref) {
      setOpen(false);
      router.push(addHref);
    }
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <div
      className={clsx(
        "w-full",
        containerClassName,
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
            text-[var(--input-label)]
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
          TRIGGER
      ================================================= */}

      <Popover.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (disabled) {
            return;
          }

          if (nextOpen) {
            scrollYBeforeOpenRef.current =
              window.scrollY;
          }

          setOpen(nextOpen);

          if (!nextOpen) {
            setSearch("");
          }
        }}
      >
        <Popover.Trigger asChild>
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-label={ariaLabel || label || placeholder}
            className={clsx(
              `
                flex
                h-[50px]
                w-full
                items-center
                justify-between
                rounded-2xl
                border
                px-5
                text-sm
                font-semibold
                tracking-wide
                outline-none
                transition-all
                duration-200
              `,

              `
                bg-[var(--surface)]
                text-[var(--fg)]
              `,

              `
                focus:border-[var(--brand-primary)]
                focus:ring-2
                focus:ring-[var(--brand-primary-soft)]
              `,

              !disabled &&
                `
                  hover:border-[var(--brand-primary-hover)]
                  hover:bg-[var(--surface-soft)]
                `,

              disabled &&
                `
                  cursor-not-allowed
                  opacity-50
                `,

              error
                ? `
                  border-[var(--danger)]
                  focus:border-[var(--danger)]
                  focus:ring-[color:var(--danger)]/15
                `
                : `
                  border-[var(--border-soft)]
                `,

              className,
            )}
          >
            <div
              className="
                flex
                min-w-0
                flex-1
                items-center
                gap-3
                text-left
              "
            >
              {icon && (
                <span
                  className="
                    shrink-0
                    text-[var(--brand-primary)]
                  "
                >
                  {icon}
                </span>
              )}

              {!icon &&
                renderSearchableIcon(
                  SelectedIcon,
                  "shrink-0 text-[var(--brand-primary)]",
                )}

              <span
                className={clsx(
                  "truncate",
                  selected ||
                    selectedOptions.length >
                      0
                    ? "text-[var(--fg)]"
                    : "text-[var(--text-soft)]",
                )}
              >
                {selectedLabel}
              </span>
            </div>

            <div
              className="
                ml-4
                flex
                shrink-0
                items-center
                gap-1
              "
            >
              {showAddButton && (
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label="Tambah data"
                  onClick={handleAdd}
                  className="
                    flex
                    h-8
                    w-8
                    items-center
                    justify-center
                    rounded-lg
                    text-[var(--text-soft)]
                    transition-all
                    duration-200
                    hover:bg-[var(--brand-primary-soft)]
                    hover:text-[var(--brand-primary)]
                  "
                >
                  <Plus size={16} />
                </span>
              )}

              <span
                className="
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  text-[var(--text-soft)]
                "
              >
                <ChevronDown
                  size={18}
                  className={clsx(
                    `
                      transition-transform
                      duration-200
                    `,
                    open &&
                      "rotate-180",
                  )}
                />
              </span>
            </div>
          </button>
        </Popover.Trigger>

        {/* =================================================
            CONTENT
        ================================================= */}

        <Popover.Portal>
          <Popover.Content
            onCloseAutoFocus={(event) => {
              event.preventDefault();

              requestAnimationFrame(() => {
                triggerRef.current?.focus({
                  preventScroll: true,
                });
              });
            }}         
            side="bottom"
            align="start"
            sideOffset={6}
            avoidCollisions
            collisionPadding={12}
            className="
              z-[9999]
              w-[var(--radix-popover-trigger-width)]
              max-h-[var(--radix-popover-content-available-height)]
              overflow-hidden
              flex
              flex-col
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-xl
            "
          >
            {/* =================================================
                CMDK

                cmdk hanya dipakai sebagai container/list.
                Filtering + keyboard dikontrol sendiri.
            ================================================= */}

            <Command
              shouldFilter={false}
            >
              {/* =========================================
                  SEARCH
              ========================================= */}

              <div
                className="
                  flex
                  items-center
                  gap-3
                  border-b
                  border-[var(--border-soft)]
                  px-4
                  py-3
                "
              >
                <Search
                  size={16}
                  className="
                    shrink-0
                    text-[var(--text-soft)]
                  "
                />

                <Command.Input
                  ref={searchInputRef}
                  value={search}
                  onValueChange={setSearch}
                  placeholder={
                    searchPlaceholder
                  }
                  onKeyDownCapture={
                    handleKeyDown
                  }
                  className="
                    h-9
                    w-full
                    bg-transparent
                    text-sm
                    text-[var(--fg)]
                    outline-none
                    placeholder:text-[var(--text-soft)]
                  "
                />
              </div>

              {/* =========================================
                  LIST
              ========================================= */}

              <Command.List
                ref={listRef}
                className="
                  min-h-0
                  max-h-[min(20rem,calc(var(--radix-popover-content-available-height)-4rem))]
                  overflow-y-auto
                  p-2
                  outline-none
                "
              >
                {loading ? (
                  <div
                    className="
                      flex
                      items-center
                      justify-center
                      gap-2
                      py-8
                      text-sm
                      text-[var(--text-soft)]
                    "
                  >
                    <span
                      className="
                        h-4
                        w-4
                        animate-spin
                        rounded-full
                        border-2
                        border-[var(--brand-primary-soft)]
                        border-t-[var(--brand-primary)]
                      "
                    />

                    Memuat data...
                  </div>
                ) : visibleOptions.length === 0 ? (
                  <Command.Empty
                    className="
                      py-8
                      text-center
                      text-sm
                      text-[var(--text-soft)]
                    "
                  >
                    {emptyMessage}
                  </Command.Empty>
                ) : (
                  <Command.Group>
                    {visibleOptions.map(
                      (
                        option,
                        index,
                      ) => {
                        const OptionIcon =
                          option.icon;

                        const selected =
                          isSelected(
                            option.value,
                          );

                        const highlighted =
                          index ===
                          highlightIndex;

                        return (
                          <Command.Item
                            key={`${option.value}-${index}`}
                            value={`option-${option.value}`}
                            disabled={
                              option.disabled
                            }
                            data-option-index={
                              index
                            }
                            aria-selected={
                              highlighted
                            }
                            onSelect={() =>
                              handleSelect(
                                option.value,
                              )
                            }
                            onMouseEnter={() =>
                              setHighlightIndex(
                                index,
                              )
                            }
                            className={clsx(
                              `
                                flex
                                cursor-pointer
                                items-center
                                justify-between
                                gap-3
                                rounded-xl
                                px-3
                                py-3
                                text-sm
                                transition-colors
                              `,

                              option.disabled &&
                                `
                                  cursor-not-allowed
                                  opacity-50
                                `,

                              highlighted &&
                                !option.disabled &&
                                `
                                  bg-[var(--brand-primary-soft)]
                                `,

                              !highlighted &&
                                !option.disabled &&
                                `
                                  hover:bg-[var(--brand-primary-soft)]
                                `,
                            )}
                          >
                            {renderOption ? (
                              renderOption({
                                option,
                                selected,
                                highlighted,
                              })
                            ) : (
                              <>
                                <div
                                  className="
                                    flex
                                    min-w-0
                                    items-center
                                    gap-3
                                  "
                                >
                                  {renderSearchableIcon(
                                    OptionIcon,
                                    "shrink-0 text-[var(--brand-primary)]",
                                  )}

                                  <span
                                    className="
                                      min-w-0
                                      truncate
                                    "
                                  >
                                    {option.label}
                                  </span>
                                </div>

                                {selected && (
                                  <Check
                                    size={16}
                                    className="
                                      shrink-0
                                      text-[var(--brand-primary)]
                                    "
                                  />
                                )}
                              </>
                            )}
                          </Command.Item>
                        );
                      },
                    )}
                  </Command.Group>
                )}
              </Command.List>
            </Command>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {/* =================================================
          HELPER / ERROR
      ================================================= */}

      {(error ||
        helperText) && (
        <div className="mt-2">
          {error ? (
            <p className="text-xs text-red-500">
              {error}
            </p>
          ) : (
            <p
              className="
                text-xs
                text-[var(--text-soft)]
              "
            >
              {helperText}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
