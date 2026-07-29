//=====================================================
// D:\aruna\apps\web\components\ui\forms\DatePicker.tsx
//=====================================================

"use client";

import { useState, useRef, useEffect, ReactNode, useCallback } from "react";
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

const ALLOWED_FORMATS = [
  "YYYY/MM/DD", "YY/MM/DD", "DD/MM/YYYY", "DD/MM/YY",
  "YYYY-MM-DD", "YY-MM-DD", "DD-MM-YYYY", "DD-MM-YY",
];

type Props = {
  label?: string;
  value?: string;
  onChange?: (value: string | undefined) => void;
  placeholder?: string;
  icon?: ReactNode;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  className?: string; 
};

export default function DatePicker({
  label,
  value,
  onChange,
  placeholder = "Pilih tanggal…",
  icon,
  disabled,
  minDate,
  maxDate,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"calendar" | "month" | "year">("calendar");

  const inputRef = useRef<HTMLInputElement | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);

  const parsedDate = value ? dayjs(value).toDate() : undefined;
  const [month, setMonth] = useState(parsedDate ?? new Date());

  useEffect(() => {
    if (parsedDate) {
      setMonth(parsedDate);
    }
  }, [value]);

  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 320,
  });

  const formatDisplay = (val?: string) =>
    val ? dayjs(val).format("DD MMMM YYYY") : "";

  const [text, setText] = useState(formatDisplay(value));
  useEffect(() => setText(formatDisplay(value)), [value]);

  // ================= POSITION ENGINE =================
  const updatePosition = useCallback(() => {
    if (!inputRef.current) return;

    const rect = inputRef.current.getBoundingClientRect();

    const MIN_WIDTH = 280;
    const MAX_WIDTH = 360;

    const calculatedWidth = Math.min(
      MAX_WIDTH,
      Math.max(MIN_WIDTH, rect.width)
    );

    setPosition({
      top: rect.bottom + 6,
      left: rect.left,
      width: calculatedWidth,
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, updatePosition]);

  // ================= CLICK OUTSIDE =================
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        popRef.current &&
        !popRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setView("calendar");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const parseStrict = (val: string) =>
    val ? dayjs(val, ALLOWED_FORMATS, true) : dayjs("", ALLOWED_FORMATS, true);

  const handleSelect = (d?: Date) => {
    if (!d) return;
    const iso = dayjs(d).format("YYYY-MM-DD");
    onChange?.(iso);
    setText(dayjs(d).format("DD MMMM YYYY"));
    setOpen(false);
    setView("calendar");
  };

  const MonthGrid = () => (
    <div className="grid grid-cols-3 gap-2 p-2">
      {Array.from({ length: 12 }).map((_, i) => (
        <button
          key={i}
          onClick={() => {
            setMonth(dayjs(month).month(i).toDate());
            setView("calendar");
          }}
          className="px-2 py-1 rounded hover:bg-teal-500/10 text-sm"
        >
          {dayjs().month(i).format("MMMM")}
        </button>
      ))}
    </div>
  );

const YearGrid = () => {
  const currentYear = dayjs(month).year();
  const startYear = Math.floor(currentYear / 12) * 12;

  return (
    <div className="p-2 w-full">
      <div className="flex justify-between items-center mb-2 text-sm font-semibold">
        <button
          onClick={() => setMonth(dayjs(month).subtract(12, "year").toDate())}
          className="px-2 py-1 rounded hover:bg-teal-500/10"
        >
          ‹
        </button>
        <span>{startYear} – {startYear + 11}</span>
        <button
          onClick={() => setMonth(dayjs(month).add(12, "year").toDate())}
          className="px-2 py-1 rounded hover:bg-teal-500/10"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 12 }).map((_, i) => {
          const y = startYear + i;
          const active = y === currentYear;
          return (
            <button
              key={y}
              onClick={() => {
                setMonth(dayjs(month).year(y).toDate());
                setView("calendar");
              }}
              className={`px-2 py-1 rounded text-sm ${
                active
                  ? "bg-teal-500 text-white"
                  : "hover:bg-teal-500/10"
              }`}
            >
              {y}
            </button>
          );
        })}
      </div>
    </div>
  );
};

  return (
    <div className="space-y-1 w-full relative">
      {label && (
        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={inputRef}
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={() => !disabled && setOpen(true)}

          onChange={(e) => {
            const val = e.target.value;
            setText(val); // bebas ketik
          }}

          onBlur={() => {
            if (!text) return;

            const parsed = parseStrict(text);
            if (parsed.isValid()) {
              const iso = parsed.format("YYYY-MM-DD");
              setText(parsed.format("DD MMMM YYYY"));
              onChange?.(iso);
            }
          }}

          onKeyDown={(e) => {
            if (e.key !== "Enter") return;

            e.preventDefault();

            if (!text) return;

            const parsed = parseStrict(text);
            if (parsed.isValid()) {
              const iso = parsed.format("YYYY-MM-DD");
              setText(parsed.format("DD MMMM YYYY"));
              onChange?.(iso);
              setOpen(false);
              setView("calendar");
            }
          }}

          className={clsx(
            "w-full h-11 pl-10 pr-10 rounded-xl border",
            "bg-white dark:bg-slate-900",
            "border-slate-200 dark:border-slate-700",
            "disabled:opacity-50",
            className
          )}
                    
        />
        <div
          className="absolute left-2 top-1/2 -translate-y-1/2 w-5 h-5 cursor-pointer text-gray-500"
          onClick={() => !disabled && setOpen((o) => !o)}
        >
          {icon ?? <Calendar size={18} />}
        </div>

        {text && !disabled && (
          <X
            className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 cursor-pointer"
            onClick={() => {
              setText("");
              onChange?.(undefined);
            }}
          />
        )}
      </div>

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
              bg-white dark:bg-slate-900
              border border-slate-200 dark:border-slate-700
              rounded-xl shadow-2xl p-3
              max-h-[70vh] overflow-y-auto
            "
          >
            <div className="flex items-center justify-between mb-2 text-sm font-semibold">
              <button
                onClick={() =>
                  setView(view === "calendar" ? "month" : "calendar")
                }
              >
                {dayjs(month).format("MMMM")}
              </button>
              <button
                onClick={() =>
                  setView(view === "calendar" ? "year" : "calendar")
                }
              >
                {dayjs(month).format("YYYY")}
              </button>
            </div>

            {view === "month" && <MonthGrid />}
            {view === "year" && <YearGrid />}
            {view === "calendar" && (
              <DayPicker
                mode="single"
                month={month}
                onMonthChange={setMonth}
                selected={parsedDate}
                onSelect={handleSelect}
                showOutsideDays
                fromDate={minDate}
                toDate={maxDate}
              />
            )}
          </div>,
          document.body
        )}

    </div>
  );
}
