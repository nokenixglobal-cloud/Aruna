// ============================================================
// apps\web\shared\profile\preferences\components\PreferencesHero.tsx
// ============================================================

"use client";

import {
  Palette,
  Sparkles,
} from "lucide-react";

import clsx from "clsx";
import type { ReactNode } from "react";
import type { PreferencesSurface } from "../types/preferences.types";

/* ============================================================
   PROPS
============================================================ */

export interface PreferencesHeroProps {
  surface?: PreferencesSurface;
  eyebrow: string;
  title: string;
  subtitle?: string;
  themeName: string;
  isCustomTheme?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  backButton?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/* ============================================================
   SURFACE LABEL
============================================================ */

const SURFACE_LABEL: Record<
  PreferencesSurface,
  string
> = {
  marketplace: "Marketplace",
  company: "Company Workspace",
  system: "System Administration",
};

/* ============================================================
   COMPONENT
============================================================ */

export default function PreferencesHero({
  surface = "marketplace",
  eyebrow,
  title,
  subtitle,
  themeName,
  isCustomTheme = false,
  primaryColor,
  secondaryColor,
  backButton,
  actions,
  className,
}: PreferencesHeroProps) {
  const primary =
    primaryColor ||
    "var(--primary)";

  const secondary =
    secondaryColor ||
    "var(--secondary)";

  return (
    <section
      className={clsx(
        `
          group
          relative
          isolate
          overflow-hidden
          rounded-[28px]
          border
          border-[var(--border-soft)]
          bg-[var(--card)]

          shadow-[0_20px_70px_rgba(0,0,0,0.08)]

          transition-all
          duration-500

          dark:shadow-[0_24px_80px_rgba(0,0,0,0.28)]
        `,
        className,
      )}
    >
      {/* ======================================================
          AMBIENT BACKGROUND
      ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          inset-0
          overflow-hidden
        "
      >
        {/* PRIMARY ORB */}

        <div
          className="
            absolute
            -right-28
            -top-32
            h-80
            w-80
            rounded-full
            opacity-[0.18]
            blur-[80px]
            transition-transform
            duration-1000
            group-hover:scale-110
          "
          style={{
            background: primary,
          }}
        />

        {/* SECONDARY ORB */}

        <div
          className="
            absolute
            -bottom-36
            left-[28%]
            h-72
            w-72
            rounded-full
            opacity-[0.10]
            blur-[90px]
            transition-transform
            duration-1000
            group-hover:translate-x-8
          "
          style={{
            background: secondary,
          }}
        />

        {/* TOP LIGHT */}

        <div
          className="
            absolute
            left-1/2
            top-0
            h-40
            w-[55%]
            -translate-x-1/2
            rounded-full
            bg-white/[0.04]
            blur-3xl
          "
        />

        {/* GRID */}

        <div
          className="
            absolute
            inset-0
            opacity-[0.035]
            [background-image:linear-gradient(to_right,var(--fg)_1px,transparent_1px),linear-gradient(to_bottom,var(--fg)_1px,transparent_1px)]
            [background-size:36px_36px]
          "
        />

        {/* VIGNETTE */}

        <div
          className="
            absolute
            inset-0
            bg-gradient-to-br
            from-transparent
            via-transparent
            to-[var(--bg)]/20
          "
        />
      </div>

      {/* ======================================================
          TOP ACCENT
      ====================================================== */}

      <div
        aria-hidden="true"
        className="
          absolute
          left-0
          right-0
          top-0
          h-[3px]
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent 0%,
              ${primary} 25%,
              ${secondary} 70%,
              transparent 100%
            )
          `,
        }}
      />

      {/* ======================================================
          CONTENT
      ====================================================== */}

      <div
        className="
          relative
          z-10
          p-6
          sm:p-8
          lg:p-10
        "
      >
        {/* ====================================================
            TOP NAVIGATION
        ==================================================== */}

        {(backButton || actions) && (
          <div
            className="
              mb-8
              flex
              items-center
              justify-between
              gap-4
            "
          >
            <div>
              {backButton}
            </div>

            {actions && (
              <div
                className="
                  flex
                  items-center
                  gap-2
                "
              >
                {actions}
              </div>
            )}
          </div>
        )}

        {/* ====================================================
            MAIN HERO
        ==================================================== */}

        <div
          className="
            grid
            gap-8
            lg:grid-cols-[1fr_auto]
            lg:items-center
          "
        >
          {/* ==================================================
              LEFT
          ================================================== */}

          <div className="min-w-0">
            {/* EYEBROW */}

            <div
              className="
                mb-4
                flex
                flex-wrap
                items-center
                gap-2
              "
            >
              <span
                className="
                  inline-flex
                  items-center
                  gap-1.5
                  rounded-full
                  border
                  border-[var(--brand-primary-soft)]
                  bg-[var(--brand-primary-soft)]
                  px-3
                  py-1.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-[var(--brand-primary)]
                "
              >
                <Sparkles
                  size={11}
                  strokeWidth={2.5}
                />

                {eyebrow}
              </span>

              <span
                className="
                  inline-flex
                  items-center
                  rounded-full
                  border
                  border-[var(--border-soft)]
                  bg-[var(--surface-soft)]
                  px-3
                  py-1.5
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                {SURFACE_LABEL[surface]}
              </span>
            </div>

            {/* TITLE */}

            <h1
              className="
                max-w-3xl
                text-3xl
                font-black
                leading-[1.05]
                tracking-[-0.035em]
                text-[var(--fg)]

                sm:text-4xl

                lg:text-[2.75rem]
              "
            >
              {title}
            </h1>

            {/* SUBTITLE */}

            {subtitle && (
              <p
                className="
                  mt-4
                  max-w-2xl
                  text-sm
                  leading-7
                  text-[var(--text-soft)]

                  sm:text-[15px]
                "
              >
                {subtitle}
              </p>
            )}
          </div>

          {/* ==================================================
              ACTIVE THEME CARD
          ================================================== */}

          <div
            className="
              relative
              w-full
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface)]/80
              p-4
              shadow-sm
              backdrop-blur-xl

              sm:max-w-[300px]

              lg:w-[300px]
            "
          >
            {/* CARD GLOW */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                -right-10
                -top-10
                h-28
                w-28
                rounded-full
                opacity-20
                blur-3xl
              "
              style={{
                background: primary,
              }}
            />

            <div
              className="
                relative
                flex
                items-center
                gap-3
              "
            >
              {/* THEME ICON */}

              <div
                className="
                  flex
                  h-12
                  w-12
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  text-white
                  shadow-lg
                "
                style={{
                  background: `
                    linear-gradient(
                      135deg,
                      ${primary},
                      ${secondary}
                    )
                  `,
                }}
              >
                <Palette
                  size={20}
                  strokeWidth={2.2}
                />
              </div>

              {/* THEME INFORMATION */}

              <div className="min-w-0">
                <p
                  className="
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.16em]
                    text-[var(--text-soft)]
                  "
                >
                  Tema Aktif
                </p>

                <p
                  className="
                    mt-1
                    truncate
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {themeName}
                </p>

                <div
                  className="
                    mt-1
                    flex
                    items-center
                    gap-2
                  "
                >
                  <span
                    className="
                      h-1.5
                      w-1.5
                      rounded-full
                    "
                    style={{
                      background:
                        primary,
                    }}
                  />

                  <span
                    className="
                      text-[10px]
                      text-[var(--text-soft)]
                    "
                  >
                    {isCustomTheme
                      ? "Custom Theme"
                      : "Preset Theme"}
                  </span>
                </div>
              </div>
            </div>

            {/* COLOR STRIP */}

            <div
              className="
                relative
                mt-4
                flex
                h-2
                overflow-hidden
                rounded-full
                bg-[var(--surface-soft)]
              "
            >
              <span
                className="h-full flex-1"
                style={{
                  background: primary,
                }}
              />

              <span
                className="h-full flex-1"
                style={{
                  background: secondary,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================
          BOTTOM EDGE
      ====================================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          bottom-0
          left-0
          right-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[var(--brand-primary)]
          to-transparent
          opacity-30
        "
      />
    </section>
  );
}