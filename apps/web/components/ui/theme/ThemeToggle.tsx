//=====================================================
// apps/web/components/ui/theme/ThemeToggle.tsx
//=====================================================

"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
export default function ThemeToggle() {
  const {
    mode,
    toggleMode,
    palette,
  } = useTheme();

  const dark = mode === "dark";

  return (
    <button
      type="button"
      onClick={toggleMode}
      aria-label={
        dark
          ? "Aktifkan Light Mode"
          : "Aktifkan Dark Mode"
      }
      title={
        dark
          ? "Switch to Light Mode"
          : "Switch to Dark Mode"
      }
      className="
        group
        relative
        flex
        h-11
        w-11
        items-center
        justify-center
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        text-[var(--fg)]
        shadow-sm
        backdrop-blur-xl
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:shadow-lg
        active:scale-95
      "
    >

      {/* =================================================
          THEME GLOW
      ================================================= */}

      <span
        className="
          pointer-events-none
          absolute
          inset-0
          opacity-0
          transition-opacity
          duration-300
          group-hover:opacity-100
        "
        style={{
          background: `
            radial-gradient(
              circle at center,
              ${palette.primary}22,
              transparent 70%
            )
          `,
        }}
      />

      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <span
        className="
          absolute
          left-1/2
          top-0
          h-px
          w-1/2
          -translate-x-1/2
          opacity-60
        "
        style={{
          background: `
            linear-gradient(
              90deg,
              transparent,
              ${palette.primary},
              transparent
            )
          `,
        }}
      />

      {/* =================================================
          ICON
      ================================================= */}

      <span className="relative z-10">

        {dark ? (

          <Sun
            size={19}
            strokeWidth={2}
            className="
              transition-all
              duration-300
              group-hover:rotate-45
            "
            style={{
              color: palette.accent,
            }}
          />

        ) : (

          <Moon
            size={19}
            strokeWidth={2}
            className="
              transition-all
              duration-300
              group-hover:-rotate-12
            "
            style={{
              color: palette.primary,
            }}
          />

        )}

      </span>

    </button>
  );
}