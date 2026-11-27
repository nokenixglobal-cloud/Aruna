"use client";

//=====================================================
// apps/web/components/ui/theme/ThemeMenu.tsx
//=====================================================

import {
  Palette,
  Moon,
  Sun,
} from "lucide-react";

import { useTheme } from "./ThemeProvider";
import ThemeColorPicker from "./ThemeColorPicker";

export default function ThemeMenu() {

  const {
    mode,
    toggleMode,
    color,
    palette,
  } = useTheme();

  const dark =
    mode === "dark";

  return (
    <div
      className="
        w-full
        max-w-sm
        overflow-hidden
        rounded-[28px]
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        text-[var(--fg)]
        shadow-2xl
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          relative
          overflow-hidden
          border-b
          border-[var(--border-soft)]
          p-5
        "
      >

        {/* Ambient glow */}

        <div
          className="
            pointer-events-none
            absolute
            -right-10
            -top-10
            h-32
            w-32
            rounded-full
            opacity-20
            blur-3xl
          "
          style={{
            background:
              palette.primary,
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

          <div
            className="
              flex
              h-11
              w-11
              shrink-0
              items-center
              justify-center
              rounded-2xl
              text-white
              shadow-lg
            "
            style={{
              background:
                `linear-gradient(
                  135deg,
                  ${palette.primary},
                  ${palette.secondary}
                )`,
            }}
          >
            <Palette size={20} />
          </div>

          <div>

            <p
              className="
                text-sm
                font-semibold
              "
            >
              Tampilan
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Sesuaikan tampilan aplikasi Anda
            </p>

          </div>

        </div>

      </div>


      {/* =================================================
          CONTENT
      ================================================= */}

      <div
        className="
          space-y-6
          p-5
        "
      >

        {/* =================================================
            MODE
        ================================================= */}

        <div className="space-y-3">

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
                text-[11px]
                text-[var(--text-muted)]
              "
            >
              Pilih tampilan terang atau gelap
            </p>

          </div>


          {/* Mode selector */}

          <div
            className="
              grid
              grid-cols-2
              gap-2
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-1.5
            "
          >

            {/* LIGHT */}

            <button
              type="button"
              onClick={() => {
                if (dark) {
                  toggleMode();
                }
              }}
              className={`
                flex
                items-center
                justify-center
                gap-2
                rounded-xl
                px-3
                py-2.5
                text-xs
                font-semibold
                transition-all
                ${
                  !dark
                    ? `
                      bg-[var(--card)]
                      text-[var(--fg)]
                      shadow-sm
                    `
                    : `
                      text-[var(--text-soft)]
                      hover:text-[var(--fg)]
                    `
                }
              `}
            >

              <Sun
                size={15}
                style={{
                  color:
                    !dark
                      ? palette.primary
                      : undefined,
                }}
              />

              Light

            </button>


            {/* DARK */}

            <button
              type="button"
              onClick={() => {
                if (!dark) {
                  toggleMode();
                }
              }}
              className={`
                flex
                items-center
                justify-center
                gap-2
                rounded-xl
                px-3
                py-2.5
                text-xs
                font-semibold
                transition-all
                ${
                  dark
                    ? `
                      bg-[var(--card)]
                      text-[var(--fg)]
                      shadow-sm
                    `
                    : `
                      text-[var(--text-soft)]
                      hover:text-[var(--fg)]
                    `
                }
              `}
            >

              <Moon
                size={15}
                style={{
                  color:
                    dark
                      ? palette.primary
                      : undefined,
                }}
              />

              Dark

            </button>

          </div>

        </div>


        {/* =================================================
            COLOR
        ================================================= */}

        <ThemeColorPicker />


        {/* =================================================
            CURRENT THEME
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-between
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            py-3
          "
        >

          <div>

            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                text-[var(--text-soft)]
              "
            >
              Tema aktif
            </p>

            <p
              className="
                mt-1
                text-xs
                font-semibold
              "
            >
              {palette.name}
            </p>

          </div>


          <div className="flex items-center gap-2">

            <span
              className="
                h-3
                w-3
                rounded-full
              "
              style={{
                background:
                  palette.primary,
              }}
            />

            <span
              className="
                font-mono
                text-[9px]
                text-[var(--text-soft)]
              "
            >
              {palette.primary}
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}