//============================================
// apps/web/components/ui/forms/DatePicker.tsx
//============================================

"use client";

import {
  useState,
  useRef,
  useEffect,
  type ReactNode,
  useCallback,
} from "react";

import dayjs from "dayjs";
import clsx from "clsx";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/id";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { Calendar, X } from "lucide-react";
import { createPortal } from "react-dom";
dayjs.extend(customParseFormat);
dayjs.locale("id");

// =====================================================
// ALLOWED DATE FORMATS
// =====================================================

const ALLOWED_FORMATS = [
  "YYYY/MM/DD",
  "YY/MM/DD",
  "DD/MM/YYYY",
  "DD/MM/YY",

  "YYYY-MM-DD",
  "YY-MM-DD",
  "DD-MM-YYYY",
  "DD-MM-YY",
];

// =====================================================
// PROPS
// =====================================================

type Props = {
  label?: string;

  labelClassName?: string;

  selectionMode?: "date" | "month";

  value?: string;

  onChange?: (
    value: string | undefined,
  ) => void;

  placeholder?: string;

  icon?: ReactNode;

  disabled?: boolean;

  required?: boolean;

  minDate?: Date;

  maxDate?: Date;

  error?: string;

  helperText?: string;

  className?: string;

  containerClassName?: string;
};

// =====================================================
// COMPONENT
// =====================================================

export default function DatePicker({
  label,
  labelClassName,
  selectionMode = "date",
  value,
  onChange,

  placeholder,

  icon,

  disabled = false,

  required = false,

  minDate,
  maxDate,

  error,
  helperText,

  className,
  containerClassName,
}: Props) {
  // ===================================================
  // STATE
  // ===================================================

  const [open, setOpen] =
    useState(false);

  const [view, setView] =
    useState<
      "calendar" |
      "month" |
      "year"
    >(selectionMode === "month" ? "month" : "calendar");

  // ===================================================
  // REFS
  // ===================================================

  const inputRef =
    useRef<HTMLInputElement | null>(
      null,
    );

  const popRef =
    useRef<HTMLDivElement | null>(
      null,
    );

  // ===================================================
  // PARSED VALUE
  // ===================================================

  const parsedDate =
    value
      ? dayjs(value).isValid()
        ? dayjs(value).toDate()
        : undefined
      : undefined;

  // ===================================================
  // MONTH
  // ===================================================

  const [month, setMonth] =
    useState<Date>(
      parsedDate ??
        new Date(),
    );

  useEffect(() => {
    if (parsedDate) {
      setMonth(parsedDate);
    }
  }, [value]);

  // ===================================================
  // DISPLAY TEXT
  // ===================================================

  const formatDisplay =
    (val?: string) =>
      val &&
      dayjs(val).isValid()
        ? dayjs(val).format(
            selectionMode === "month" ? "MMMM YYYY" : "DD MMMM YYYY",
          )
        : "";

  const [text, setText] =
    useState(
      formatDisplay(value),
    );

  useEffect(() => {
    setText(
      formatDisplay(value),
    );
  }, [value]);

  // ===================================================
  // POSITION
  // ===================================================

  const [position, setPosition] =
    useState({
      top: 0,
      left: 0,
      width: 320,
    });

  const updatePosition =
    useCallback(() => {
      if (!inputRef.current) {
        return;
      }

      const rect =
        inputRef.current.getBoundingClientRect();

      const MIN_WIDTH = 280;
      const MAX_WIDTH = 360;

      const calculatedWidth =
        Math.min(
          MAX_WIDTH,
          Math.max(
            MIN_WIDTH,
            rect.width,
          ),
        );

      setPosition({
        top: rect.bottom + 6,
        left: rect.left,
        width: calculatedWidth,
      });
    }, []);

  // ===================================================
  // POSITION EVENTS
  // ===================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    updatePosition();

    window.addEventListener(
      "scroll",
      updatePosition,
      true,
    );

    window.addEventListener(
      "resize",
      updatePosition,
    );

    return () => {
      window.removeEventListener(
        "scroll",
        updatePosition,
        true,
      );

      window.removeEventListener(
        "resize",
        updatePosition,
      );
    };
  }, [
    open,
    updatePosition,
  ]);

  // ===================================================
  // CLICK OUTSIDE
  // ===================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    const handler =
      (event: MouseEvent) => {
        const target =
          event.target as Node;

        if (
          popRef.current &&
          !popRef.current.contains(
            target,
          ) &&
          inputRef.current &&
          !inputRef.current.contains(
            target,
          )
        ) {
          setOpen(false);
          setView(selectionMode === "month" ? "month" : "calendar");
        }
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
  }, [open, selectionMode]);

  // ===================================================
  // STRICT PARSER
  // ===================================================

  const parseStrict =
    (val: string) =>
      val
        ? dayjs(
            val,
            ALLOWED_FORMATS,
            true,
          )
        : dayjs(
            "",
            ALLOWED_FORMATS,
            true,
          );

  // ===================================================
  // SELECT DATE
  // ===================================================

  const handleSelect =
    (date?: Date) => {
      if (!date) {
        return;
      }

      const selected = dayjs(date).format("YYYY-MM-DD");

      const display =
        dayjs(date).format(
          "DD MMMM YYYY",
        );

      setText(display);

      onChange?.(selected);

      setOpen(false);
      setView(selectionMode === "month" ? "month" : "calendar");
    };

  // ===================================================
  // MONTH GRID
  // ===================================================

  const MonthGrid =
    () => (
      <div
        className="
          grid
          grid-cols-3
          gap-2
          p-2
        "
      >
        {Array.from({
          length: 12,
        }).map((_, index) => {
          const active =
            dayjs(month).month() ===
            index;

          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                const selectedMonth = dayjs(month).month(index);
                setMonth(selectedMonth.toDate());

                if (selectionMode === "month") {
                  onChange?.(selectedMonth.format("YYYY-MM"));
                  setText(selectedMonth.format("MMMM YYYY"));
                  setOpen(false);
                  setView("month");
                } else {
                  setView("calendar");
                }
              }}
              className={clsx(
                `
                  flex
                  h-10
                  items-center
                  justify-center
                  rounded-xl
                  px-3
                  text-sm
                  font-medium
                  capitalize
                  outline-none
                  transition-colors
                  duration-200
                `,

                active
                  ? `
                    bg-[var(--brand-primary)]
                    text-[var(--brand-primary-foreground)]
                  `
                  : `
                    text-[var(--fg)]
                    hover:bg-[var(--brand-primary-soft)]
                    hover:text-[var(--brand-primary)]
                  `,
              )}
            >
              {dayjs()
                .month(index)
                .format("MMMM")}
            </button>
          );
        })}
      </div>
    );

  // ===================================================
  // YEAR GRID
  // ===================================================

  const YearGrid =
    () => {
      const currentYear =
        dayjs(month).year();

      const startYear =
        Math.floor(
          currentYear / 12,
        ) * 12;

      return (
        <div className="w-full p-2">
          {/* =========================================
              YEAR NAVIGATION
          ========================================= */}

          <div
            className="
              mb-3
              flex
              h-8
              items-center
              justify-between
              text-sm
              font-semibold
            "
          >
            <button
              type="button"
              aria-label="Tahun sebelumnya"
              onClick={() =>
                setMonth(
                  dayjs(month)
                    .subtract(
                      12,
                      "year",
                    )
                    .toDate(),
                )
              }
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                text-lg
                leading-none
                text-[var(--text-soft)]
                outline-none
                transition-colors
                duration-200
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
              "
            >
              ‹
            </button>

            <span className="text-[var(--fg)]">
              {startYear}
              {" – "}
              {startYear + 11}
            </span>

            <button
              type="button"
              aria-label="Tahun berikutnya"
              onClick={() =>
                setMonth(
                  dayjs(month)
                    .add(
                      12,
                      "year",
                    )
                    .toDate(),
                )
              }
              className="
                flex
                h-8
                w-8
                items-center
                justify-center
                rounded-lg
                text-lg
                leading-none
                text-[var(--text-soft)]
                outline-none
                transition-colors
                duration-200
                hover:bg-[var(--brand-primary-soft)]
                hover:text-[var(--brand-primary)]
              "
            >
              ›
            </button>
          </div>

          {/* =========================================
              YEAR LIST
          ========================================= */}

          <div
            className="
              grid
              grid-cols-4
              gap-2
            "
          >
            {Array.from({
              length: 12,
            }).map((_, index) => {
              const year =
                startYear + index;

              const active =
                year === currentYear;

              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    setMonth(
                      dayjs(month)
                        .year(year)
                        .toDate(),
                    );

                    setView(selectionMode === "month" ? "month" : "calendar");
                  }}
                  className={clsx(
                    `
                      flex
                      h-10
                      items-center
                      justify-center
                      rounded-xl
                      px-2
                      text-sm
                      font-medium
                      outline-none
                      transition-colors
                      duration-200
                    `,

                    active
                      ? `
                        bg-[var(--brand-primary)]
                        text-[var(--brand-primary-foreground)]
                      `
                      : `
                        text-[var(--fg)]
                        hover:bg-[var(--brand-primary-soft)]
                        hover:text-[var(--brand-primary)]
                      `,
                  )}
                >
                  {year}
                </button>
              );
            })}
          </div>
        </div>
      );
    };

  // ===================================================
  // OPEN / CLOSE
  // ===================================================

  const handleOpen =
    () => {
      if (disabled) {
        return;
      }

      setView(selectionMode === "month" ? "month" : "calendar");
      setOpen(true);
    };

  const handleToggle =
    () => {
      if (disabled) {
        return;
      }

      setOpen(
        (current) => !current,
      );
    };

  // ===================================================
  // INPUT COMMIT
  // ===================================================

  const commitInput =
    () => {
      if (!text) {
        return;
      }

      const parsed = selectionMode === "month"
        ? dayjs(text, ["MMMM YYYY", "YYYY-MM"], "id", true)
        : parseStrict(text);

      if (!parsed.isValid()) {
        return;
      }

      const selected = parsed.format(
        selectionMode === "month" ? "YYYY-MM" : "YYYY-MM-DD",
      );

      const display = parsed.format(
        selectionMode === "month" ? "MMMM YYYY" : "DD MMMM YYYY",
      );

      setText(display);

      onChange?.(selected);
    };

  // ===================================================
  // CLEAR
  // ===================================================

  const handleClear =
    () => {
      setText("");

      onChange?.(undefined);

      setOpen(false);
      setView(selectionMode === "month" ? "month" : "calendar");
    };

  // ===================================================
  // RENDER
  // ===================================================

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
          className={clsx(`
            mb-2
            block
            text-sm
            font-semibold
            text-[var(--input-label)]
          `, labelClassName)}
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
          INPUT
      ================================================= */}

      <div className="relative">
        <input
          ref={inputRef}
          value={text}
          disabled={disabled}
          placeholder={placeholder ?? (selectionMode === "month" ? "Pilih bulan dan tahun…" : "Pilih tanggal…")}
          onFocus={handleOpen}
          onChange={(event) => {
            setText(
              event.target.value,
            );
          }}
          onBlur={commitInput}
          onKeyDown={(event) => {
            if (
              event.key !== "Enter"
            ) {
              return;
            }

            event.preventDefault();

            commitInput();

            setOpen(false);
            setView(selectionMode === "month" ? "month" : "calendar");
          }}
          className={clsx(
            `
              h-[50px]
              w-full
              rounded-2xl
              border
              px-5
              pl-14
              pr-14
              text-sm
              font-semibold
              tracking-wide
              outline-none
              transition-all
              duration-200

              bg-[var(--surface)]
              text-[var(--fg)]

              placeholder:text-[var(--text-soft)]

              hover:border-[var(--brand-primary-hover)]
              hover:bg-[var(--surface-soft)]

              focus:border-[var(--brand-primary)]
              focus:ring-2
              focus:ring-[var(--brand-primary-soft)]

              disabled:cursor-not-allowed
              disabled:opacity-50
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
        />

        {/* =================================================
            CALENDAR BUTTON
        ================================================= */}

        <button
          type="button"
          disabled={disabled}
          onClick={handleToggle}
          aria-label={selectionMode === "month" ? "Pilih bulan dan tahun" : "Pilih tanggal"}
          className="
            absolute
            left-2
            top-1/2
            flex
            h-8
            w-8
            -translate-y-1/2
            items-center
            justify-center
            rounded-lg
            text-[var(--text-soft)]
            outline-none
            transition-all
            duration-200
            hover:bg-[var(--brand-primary-soft)]
            hover:text-[var(--brand-primary)]
            disabled:pointer-events-none
          "
        >
          {icon ?? (
            <Calendar size={18} />
          )}
        </button>

        {/* =================================================
            CLEAR BUTTON
        ================================================= */}

        {text && !disabled && (
          <button
            type="button"
            aria-label="Hapus tanggal"
            onClick={handleClear}
            className="
              absolute
              right-2
              top-1/2
              flex
              h-8
              w-8
              -translate-y-1/2
              items-center
              justify-center
              rounded-lg
              text-[var(--text-soft)]
              outline-none
              transition-all
              duration-200
              hover:bg-[var(--danger)]
              hover:text-white
            "
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* =================================================
          CALENDAR PORTAL
      ================================================= */}

      {open &&
        createPortal(
          <div
            ref={popRef}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: position.width,
              zIndex: 9999,
            }}
            className="
              max-h-[70vh]
              overflow-y-auto
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              p-3
              text-[var(--fg)]
              shadow-2xl
              backdrop-blur-xl
            "
          >
            {/* =================================================
                HEADER
            ================================================= */}

            <div
              className="
                mb-2
                flex
                items-center
                justify-between
                gap-2
                text-sm
                font-semibold
              "
            >
              <button
                type="button"
                onClick={() => {
                  if (selectionMode !== "month") {
                    setView(view === "calendar" ? "month" : "calendar");
                  }
                }}
                aria-label={selectionMode === "month" ? undefined : "Pilih bulan"}
                className="
                  rounded-lg
                  px-2
                  py-1
                  capitalize
                  text-[var(--fg)]
                  outline-none
                  transition-colors
                  duration-200
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                {dayjs(month).format(
                  "MMMM",
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectionMode === "month") {
                    setView(view === "year" ? "month" : "year");
                  } else {
                    setView(view === "calendar" ? "year" : "calendar");
                  }
                }}
                className="
                  rounded-lg
                  px-2
                  py-1
                  text-[var(--fg)]
                  outline-none
                  transition-colors
                  duration-200
                  hover:bg-[var(--brand-primary-soft)]
                  hover:text-[var(--brand-primary)]
                "
              >
                {dayjs(month).format(
                  "YYYY",
                )}
              </button>
            </div>

            {/* =================================================
                MONTH VIEW
            ================================================= */}

            {view === "month" && (
              <MonthGrid />
            )}

            {/* =================================================
                YEAR VIEW
            ================================================= */}

            {view === "year" && (
              <YearGrid />
            )}

            {/* =================================================
                CALENDAR VIEW
            ================================================= */}

            {view === "calendar" && (
              <DayPicker
                mode="single"
                month={month}
                onMonthChange={
                  setMonth
                }
                selected={parsedDate}
                onSelect={handleSelect}
                showOutsideDays
                fromDate={minDate}
                toDate={maxDate}
                className="
                  aruna-datepicker
                "
              />
            )}
          </div>,
          document.body,
        )}

      {/* =================================================
          HELPER / ERROR
      ================================================= */}

      {(error || helperText) && (
        <div className="mt-2">
          {error ? (
            <p
              className="
                text-xs
                text-[var(--danger)]
              "
            >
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
