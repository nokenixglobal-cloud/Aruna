// ============================================================
// apps\web\shared\profile\preferences\components\AppearanceSection.tsx
// ============================================================

"use client";

import {
  Check,
  Moon,
  Palette,
  Sun,
} from "lucide-react";

import clsx from "clsx";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import ThemeColorPicker from "@/components/ui/theme/ThemeColorPicker";
import ThemeCustomizer from "@/components/ui/theme/ThemeCustomizer";
import { useTheme } from "@/components/ui/theme/ThemeProvider";
import type { ThemeMode } from "@/components/ui/theme/theme-types";

/* ============================================================
   TYPES
============================================================ */

export interface AppearanceSectionProps {
  className?: string;
  title?: string;
  subtitle?: string;
  disabled?: boolean;
  showPresetColors?: boolean;
  showCustomizer?: boolean;
  showPreview?: boolean;
  showThemeSummary?: boolean;
}

/* ============================================================
   COMPONENT
============================================================ */

export default function AppearanceSection({
  className,
  title = "Tampilan Aplikasi",
  subtitle = "Sesuaikan mode, warna, dan tampilan aplikasi sesuai kenyamanan Anda.",
  disabled = false,
  showPresetColors = true,
  showCustomizer = true,
  showPreview = true,
  showThemeSummary = true,
}: AppearanceSectionProps) {
  const {
    mode,
    palette,

    setMode,
  } = useTheme();

  const primary =
    palette.primary;

  const secondary =
    palette.secondary;

  const accent =
    palette.accent;

  const setThemeMode = (
    nextMode: ThemeMode,
  ) => {
    if (disabled) {
      return;
    }

    setMode(nextMode);
  };

  return (
    <GlassCard
      className={clsx(
        "overflow-hidden p-6 sm:p-8",
        disabled &&
          "pointer-events-none opacity-60",
        className,
      )}
    >
      {/* ======================================================
          HEADER
      ====================================================== */}

      <SectionTitle
        title={title}
        subtitle={subtitle}
        divider={false}
        className="mb-8"
      />

      {/* ======================================================
          MODE
      ====================================================== */}

      <section>
        <div
          className="
            flex
            items-start
            gap-3
          "
        >
          <div
            className="
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--brand-primary-soft)]
              bg-[var(--brand-primary-soft)]
              text-[var(--brand-primary)]
            "
          >
            <Palette size={18} />
          </div>

          <div>
            <p
              className="
                text-[10px]
                font-bold
                uppercase
                tracking-[0.18em]
                text-[var(--text-soft)]
              "
            >
              Mode Tampilan
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-muted)]
              "
            >
              Pilih tampilan terang atau
              gelap untuk seluruh aplikasi.
            </p>
          </div>
        </div>

        {/* ====================================================
            MODE SELECTOR
        ==================================================== */}

        <div
          className="
            mt-5
            max-w-xl
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-1.5
          "
        >
          <div
            className="
              grid
              grid-cols-2
              gap-1.5
            "
          >
            {/* LIGHT */}

            <ModeButton
              active={
                mode === "light"
              }
              icon={Sun}
              label="Light"
              description="Tampilan terang"
              color={primary}
              onClick={() =>
                setThemeMode("light")
              }
            />

            {/* DARK */}

            <ModeButton
              active={
                mode === "dark"
              }
              icon={Moon}
              label="Dark"
              description="Tampilan gelap"
              color={primary}
              onClick={() =>
                setThemeMode("dark")
              }
            />
          </div>
        </div>
      </section>

      {/* ======================================================
          PRESET COLORS
      ====================================================== */}

      {showPresetColors && (
        <section
          className="
            mt-9
            border-t
            border-[var(--border-soft)]
            pt-8
          "
        >
          <ThemeColorPicker />
        </section>
      )}

      {/* ======================================================
          CUSTOM THEME
      ====================================================== */}

      {showCustomizer && (
        <section
          className="
            mt-8
            border-t
            border-[var(--border-soft)]
            pt-8
          "
        >
          <ThemeCustomizer />
        </section>
      )}

      {/* ======================================================
          LIVE PREVIEW
      ====================================================== */}

      {showPreview && (
        <section
          className="
            mt-8
            border-t
            border-[var(--border-soft)]
            pt-8
          "
        >
          <div
            className="
              mb-5
              flex
              items-start
              justify-between
              gap-4
            "
          >
            <div>
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.18em]
                  text-[var(--text-soft)]
                "
              >
                Live Preview
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--text-muted)]
                "
              >
                Preview mengikuti warna
                tema yang sedang aktif.
              </p>
            </div>

            <div
              className="
                hidden
                items-center
                gap-2
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-1.5
                sm:flex
              "
            >
              <span
                className="
                  h-2
                  w-2
                  animate-pulse
                  rounded-full
                  bg-emerald-500
                "
              />

              <span
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-[var(--text-soft)]
                "
              >
                Live
              </span>
            </div>
          </div>

          <div
            className="
              grid
              gap-3
              sm:grid-cols-3
            "
          >
            {/* PRIMARY */}

            <PreviewCard
              label="Primary"
              title="Tombol Utama"
              background={primary}
              foreground={
                palette.primaryForeground
              }
            />

            {/* SECONDARY */}

            <PreviewCard
              label="Secondary"
              title="Aksen Sekunder"
              background={secondary}
              foreground={
                palette.secondaryForeground
              }
            />

            {/* ACCENT */}

            <PreviewCard
              label="Accent"
              title="Highlight"
              background={accent}
              foreground={
                palette.accentForeground
              }
            />
          </div>
        </section>
      )}

      {/* ======================================================
          ACTIVE THEME FOOTER
      ====================================================== */}

      {showThemeSummary && (
        <div
          className="
            mt-8
            flex
            flex-col
            gap-3
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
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
              {palette.name}
            </p>
          </div>

          <div
            className="
              flex
              items-center
              gap-2
            "
          >
            <span
              className="
                rounded-full
                border
                border-[var(--border-soft)]
                bg-[var(--surface)]
                px-2.5
                py-1
                text-[9px]
                font-bold
                uppercase
                tracking-wider
                text-[var(--text-soft)]
              "
            >
              {mode === "dark"
                ? "Dark Mode"
                : "Light Mode"}
            </span>

            <span
              className="
                h-6
                w-6
                rounded-full
                border-2
                border-[var(--card)]
                shadow-sm
              "
              style={{
                background:
                  primary,
              }}
              aria-hidden="true"
            />
          </div>
        </div>
      )}
    </GlassCard>
  );
}

/* ============================================================
   MODE BUTTON
============================================================ */

function ModeButton({
  active,
  icon: Icon,
  label,
  description,
  color,
  onClick,
}: {
  active: boolean;
  icon: typeof Sun;
  label: string;
  description: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={clsx(
        `
          group
          relative
          flex
          min-h-[76px]
          items-center
          gap-3
          rounded-xl
          px-4
          py-3
          text-left
          transition-all
          duration-200
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--primary)]
        `,
        active
          ? `
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-sm
            `
          : `
              text-[var(--text-soft)]
              hover:bg-[var(--surface)]
              hover:text-[var(--fg)]
            `,
      )}
    >
      {/* ICON */}

      <span
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-xl
          transition-all
          duration-200
          group-hover:scale-105
        "
        style={{
          background: active
            ? `color-mix(in srgb, ${color} 12%, transparent)`
            : undefined,
          color: active
            ? color
            : undefined,
        }}
      >
        <Icon size={18} />
      </span>

      {/* TEXT */}

      <span className="min-w-0 flex-1">
        <span
          className="
            block
            text-xs
            font-bold
          "
        >
          {label}
        </span>

        <span
          className="
            mt-0.5
            block
            text-[10px]
            text-[var(--text-soft)]
          "
        >
          {description}
        </span>
      </span>

      {/* CHECK */}

      {active && (
        <span
          className="
            flex
            h-6
            w-6
            shrink-0
            items-center
            justify-center
            rounded-full
            text-white
          "
          style={{
            background:
              color,
          }}
        >
          <Check size={13} />
        </span>
      )}
    </button>
  );
}

/* ============================================================
   PREVIEW CARD
============================================================ */

function PreviewCard({
  label,
  title,
  background,
  foreground,
}: {
  label: string;
  title: string;
  background: string;
  foreground: string;
}) {
  return (
    <div
      className="
        group
        relative
        min-h-[120px]
        overflow-hidden
        rounded-2xl
        p-5
        shadow-sm
        transition-transform
        duration-300
        hover:-translate-y-0.5
      "
      style={{
        background,
        color: foreground,
      }}
    >
      {/* GLOW */}

      <div
        className="
          pointer-events-none
          absolute
          -right-8
          -top-8
          h-24
          w-24
          rounded-full
          bg-white/20
          blur-2xl
          transition-transform
          duration-500
          group-hover:scale-125
        "
      />

      <div className="relative">
        <p
          className="
            text-[9px]
            font-bold
            uppercase
            tracking-[0.16em]
            opacity-70
          "
        >
          {label}
        </p>

        <p
          className="
            mt-3
            text-sm
            font-bold
          "
        >
          {title}
        </p>
      </div>
    </div>
  );
}
