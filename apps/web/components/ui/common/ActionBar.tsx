//=====================================================
// D:\aruna\apps\web\components\ui\common\ActionBar.tsx
//=====================================================

"use client";

import clsx from "clsx";

export type ActionBarAlign = "left" | "center" | "right";

export type ActionBarProps = {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;

  status?: {
    label: string;
    tone?: "success" | "warning" | "danger" | "info" | "neutral";
  };

  actions?: React.ReactNode;
  children?: React.ReactNode;

  compact?: boolean;
  noDivider?: boolean;
  layout?: "grid" | "custom";

  // NEW ✨
  align?: ActionBarAlign; // alignment for actions & children
};

export default function ActionBar({
  title,
  subtitle,
  icon,
  status,
  actions,
  children,
  compact = false,
  noDivider = false,
  layout = "grid",
  align = "left",
}: ActionBarProps) {
  const toneMap = {
    success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    warning: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    danger: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
    info: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
    neutral: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  } as const;

  const alignMap = {
    left: "justify-start text-left",
    center: "justify-center text-center",
    right: "justify-end text-right",
  } as const;

  return (
    <div className={clsx("space-y-4", compact ? "pt-2" : "pt-4")}>

      {/* ================= HEADER ================= */}
      {(title || actions) && (
        <div
          className={clsx(
            "flex flex-col md:flex-row md:items-center gap-3",
            align === "right" && "md:justify-between",
            align === "left" && "md:justify-between",
            align === "center" && "md:justify-center"
          )}
        >

          {/* LEFT SIDE */}
          <div className={clsx("flex items-start gap-3", align === "center" && "mx-auto")}> 

            {icon && (
              <div className="mt-1 text-slate-500 dark:text-slate-400">
                {icon}
              </div>
            )}

            <div className="space-y-1">
              {title && (
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    {title}
                  </h2>

                  {status && (
                    <span
                      className={clsx(
                        "px-2 py-0.5 text-xs rounded-full font-medium",
                        toneMap[status.tone || "neutral"]
                      )}
                    >
                      {status.label}
                    </span>
                  )}
                </div>
              )}

              {subtitle && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>

          </div>

          {/* ACTIONS */}
          {actions && (
            <div
              className={clsx(
                "flex flex-wrap items-center gap-2",
                alignMap[align]
              )}
            >
              {actions}
            </div>
          )}
        </div>
      )}

      {/* ================= CONTENT ================= */}
      {children && (
        <div
          className={clsx(
            layout === "grid" && "grid grid-cols-2 md:grid-cols-4 gap-3",
            layout === "custom" && "flex flex-wrap gap-3",
            alignMap[align]
          )}
        >
          {children}
        </div>
      )}

      {/* ================= DIVIDER ================= */}
      {!noDivider && (
        <div className="border-b border-slate-200 dark:border-slate-700" />
      )}

    </div>
  );
}
