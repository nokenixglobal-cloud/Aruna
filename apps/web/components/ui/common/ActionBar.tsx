//============================================
// apps/web/components/ui/common/ActionBar.tsx
//============================================

"use client";

import clsx from "clsx";

export type ActionBarAlign =
  | "left"
  | "center"
  | "right";

export type ActionBarProps = {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;

  status?: {
    label: string;
    tone?:
      | "success"
      | "warning"
      | "danger"
      | "info"
      | "neutral";
  };

  actions?: React.ReactNode;
  children?: React.ReactNode;

  compact?: boolean;
  noDivider?: boolean;

  layout?:
    | "grid"
    | "custom";

  align?: ActionBarAlign;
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

  // =====================================================
  // STATUS TONE
  // =====================================================

  const toneMap = {
    success: `
      bg-[color-mix(in_srgb,var(--success)_12%,transparent)]
      text-[var(--success)]
      border
      border-[color-mix(in_srgb,var(--success)_20%,transparent)]
    `,

    warning: `
      bg-[color-mix(in_srgb,var(--warning)_12%,transparent)]
      text-[var(--warning)]
      border
      border-[color-mix(in_srgb,var(--warning)_20%,transparent)]
    `,

    danger: `
      bg-[color-mix(in_srgb,var(--danger)_12%,transparent)]
      text-[var(--danger)]
      border
      border-[color-mix(in_srgb,var(--danger)_20%,transparent)]
    `,

    info: `
      bg-[color-mix(in_srgb,var(--info)_12%,transparent)]
      text-[var(--info)]
      border
      border-[color-mix(in_srgb,var(--info)_20%,transparent)]
    `,

    neutral: `
      bg-[var(--surface-soft)]
      text-[var(--text-soft)]
      border
      border-[var(--border-soft)]
    `,
  } as const;

  // =====================================================
  // ALIGNMENT
  // =====================================================

  const alignMap = {
    left:
      "justify-start text-left",

    center:
      "justify-center text-center",

    right:
      "justify-end text-right",
  } as const;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className={clsx(
        "space-y-4",
        compact
          ? "pt-2"
          : "pt-4",
      )}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      {(title || actions) && (
        <div
          className={clsx(
            `
              flex
              flex-col
              gap-3
              md:flex-row
              md:items-center
            `,

            align === "left" &&
              "md:justify-between",

            align === "right" &&
              "md:justify-between",

            align === "center" &&
              "md:justify-center",
          )}
        >

          {/* =============================================
              TITLE SIDE
          ============================================= */}

          <div
            className={clsx(
              "flex items-start gap-3",

              align === "center" &&
                "mx-auto",
            )}
          >

            {/* ICON */}

            {icon && (
              <div
                className="
                  mt-1
                  shrink-0
                  text-[var(--brand-primary)]
                "
              >
                {icon}
              </div>
            )}

            {/* TITLE CONTENT */}

            <div className="space-y-1">

              {/* TITLE + STATUS */}

              {title && (
                <div
                  className="
                    flex
                    flex-wrap
                    items-center
                    gap-2
                  "
                >

                  <h2
                    className="
                      text-lg
                      font-semibold
                      tracking-tight
                      text-[var(--fg)]
                    "
                  >
                    {title}
                  </h2>

                  {/* STATUS */}

                  {status && (
                    <span
                      className={clsx(
                        `
                          inline-flex
                          items-center
                          rounded-full
                          px-2.5
                          py-1
                          text-xs
                          font-medium
                          transition-colors
                        `,

                        toneMap[
                          status.tone ??
                            "neutral"
                        ],
                      )}
                    >
                      {status.label}
                    </span>
                  )}

                </div>
              )}

              {/* SUBTITLE */}

              {subtitle && (
                <p
                  className="
                    text-sm
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  {subtitle}
                </p>
              )}

            </div>

          </div>


          {/* =============================================
              ACTIONS
          ============================================= */}

          {actions && (
            <div
              className={clsx(
                `
                  flex
                  flex-wrap
                  items-center
                  gap-2
                `,
                alignMap[align],
              )}
            >
              {actions}
            </div>
          )}

        </div>
      )}


      {/* =================================================
          CONTENT
      ================================================= */}

      {children && (
        <div
          className={clsx(

            layout === "grid" &&
              `
                grid
                grid-cols-2
                gap-3
                md:grid-cols-4
              `,

            layout === "custom" &&
              `
                flex
                flex-wrap
                gap-3
              `,

            alignMap[align],
          )}
        >
          {children}
        </div>
      )}


      {/* =================================================
          DIVIDER
      ================================================= */}

      {!noDivider && (
        <div
          className="
            h-px
            w-full
            bg-[var(--border-soft)]
            opacity-80
          "
        />
      )}

    </div>
  );
}