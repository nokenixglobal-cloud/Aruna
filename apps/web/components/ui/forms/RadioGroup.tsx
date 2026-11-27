//============================================
// apps\web\components\ui\forms\RadioGroup.tsx
//============================================

"use client";

import { Check, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

interface RadioOption {
  value: string;
  label: string;
  shortLabel?: string;
  description?: string;
  helper?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

interface RadioGroupProps {
  value: string;
  options: RadioOption[];
  onChange: (value: string) => void;
  name: string;
  className?: string;
  disabled?: boolean;
  columns?: 1 | 2 | 3;
  showActiveBadge?: boolean;
  size?: "sm" | "md";
}

export default function RadioGroup({
  value,
  options,
  onChange,
  name,
  className = "",
  disabled = false,
  columns = 3,
  showActiveBadge = false,
  size = "md",
}: RadioGroupProps) {
  const compact = size === "sm";
  const columnClass = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3",
  }[columns];

  return (
    <div
      className={`grid ${columnClass} ${compact ? "gap-2" : "gap-4"} ${className}`}
      role="radiogroup"
      aria-disabled={disabled}
    >
      {options.map((option) => {
        const active = value === option.value;

        return (
          <label
            key={option.value}
            className={[
              "group relative min-w-0 overflow-hidden",
              `cursor-pointer border ${compact ? "rounded-xl" : "rounded-2xl"}`,
              "text-left transition-all duration-200",
              active
                ? [
                    "border-[var(--brand-primary)]",
                    "bg-[var(--brand-primary-soft)]",
                    "shadow-sm",
                  ].join(" ")
                : [
                    "border-[var(--border-soft)]",
                    "bg-[var(--surface-soft)]",
                    "hover:border-[var(--brand-primary-soft)]",
                    "hover:bg-[var(--surface)]",
                  ].join(" "),
              disabled &&
                "cursor-not-allowed opacity-55",
              option.disabled &&
                "cursor-not-allowed opacity-45",
            ].join(" ")}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={active}
              disabled={disabled || option.disabled}
              onChange={(event) =>
                onChange(event.target.value)
              }
              className="sr-only"
            />

            {/* Active accent */}
            <span
              className={[
                "absolute inset-y-3 left-0 w-[3px]",
                "rounded-r-full transition-all duration-300",
                active
                  ? "bg-[var(--brand-primary)]"
                  : "bg-transparent",
              ].join(" ")}
            />

            <span className={`relative flex ${compact ? "min-h-[50px] items-center gap-2 px-2.5 py-2" : "min-h-[60px] items-start gap-3 p-4"}`}>
              {/* Icon */}
              {option.icon && (
                <span
                  className={[
                    `relative flex shrink-0 items-center justify-center border ${compact ? "h-7 w-7 rounded-lg" : "h-10 w-10 rounded-xl"}`,
                    "transition-all duration-200",
                    active
                      ? [
                          "border-[var(--brand-primary-soft)]",
                          "bg-[var(--surface)]",
                          "text-[var(--brand-primary)]",
                        ].join(" ")
                      : [
                          "border-[var(--border-soft)]",
                          "bg-[var(--surface)]",
                          "text-[var(--text-soft)]",
                        ].join(" "),
                  ].join(" ")}
                >
                  {option.icon}

                  {active && (
                    <span
                      className="
                        absolute -right-1 -top-1
                        flex h-4 w-4
                        items-center justify-center
                        rounded-full
                        bg-[var(--brand-primary)]
                        text-white
                      "
                    >
                      <Check
                        size={9}
                        strokeWidth={3}
                      />
                    </span>
                  )}
                </span>
              )}

              {/* Content */}
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span
                    className={[
                      `block truncate font-bold ${compact ? "text-xs" : "text-sm"}`,
                      active
                        ? "text-[var(--brand-primary)]"
                        : "text-[var(--fg)]",
                    ].join(" ")}
                  >
                    {option.label}
                  </span>

                  {showActiveBadge &&
                    active && (
                      <span
                        className="
                          hidden shrink-0 items-center gap-1
                          rounded-md px-1.5 py-0.5
                          text-[9px] font-bold uppercase
                          tracking-[0.08em]
                          sm:inline-flex
                        "
                        style={{
                          background:
                            "var(--brand-primary-soft)",
                          color:
                            "var(--brand-primary)",
                        }}
                      >
                        <Sparkles size={9} />
                        Active
                      </span>
                    )}
                </span>

                {option.shortLabel && (
                  <span
                    className="
                      mt-0.5 block
                      text-[10px]
                      font-medium
                      text-[var(--text-soft)]
                    "
                  >
                    {option.shortLabel}
                  </span>
                )}

                {option.description && (
                  <span
                    className="
                      mt-1 block
                      text-[11px]
                      leading-4
                      text-[var(--text-soft)]
                    "
                  >
                    {option.description}
                  </span>
                )}

                {option.helper && (
                  <span
                    className="
                      mt-1 block
                      text-[10px]
                      leading-4
                      text-[var(--text-soft)]
                      opacity-70
                    "
                  >
                    {option.helper}
                  </span>
                )}
              </span>

              {/* Radio indicator */}
              <span
                className={[
                  `flex shrink-0 items-center justify-center rounded-full border ${compact ? "h-4 w-4" : "h-5 w-5"}`,
                  active
                    ? [
                        "border-[var(--brand-primary)]",
                        "bg-[var(--brand-primary)]",
                      ].join(" ")
                    : [
                        "border-[var(--border-soft)]",
                        "bg-[var(--surface)]",
                      ].join(" "),
                ].join(" ")}
                aria-hidden="true"
              >
                {active && (
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </span>
            </span>

            {/* Active bottom line */}
            <span
              className={[
                `absolute ${compact ? "inset-x-3" : "inset-x-5"} bottom-0 h-[2px]`,
                "rounded-full transition-all duration-300",
                active
                  ? "bg-[var(--brand-primary)] opacity-90"
                  : "bg-transparent opacity-0",
              ].join(" ")}
            />
          </label>
        );
      })}
    </div>
  );
}
