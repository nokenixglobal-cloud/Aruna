"use client";

//=====================================================
// apps/web/components/ui/theme/ThemeCustomizer.tsx
//=====================================================

import { RotateCcw, Save, Palette } from "lucide-react";

import { useTheme } from "./ThemeProvider";
import type { CustomThemePalette } from "./theme-types";


/* =====================================================
   COLOR FIELD
===================================================== */

type ColorFieldProps = {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
};


/* =====================================================
   COLOR INPUT
===================================================== */

function ColorField({
  label,
  description,
  value,
  onChange,
}: ColorFieldProps) {

  return (
    <div
      className="
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]
        p-4
      "
    >

      <div className="flex items-center gap-3">

        {/* Color picker */}

        <label
          className="
            relative
            block
            h-12
            w-12
            shrink-0
            cursor-pointer
            overflow-hidden
            rounded-2xl
            border
            border-white/20
            shadow-sm
          "
          style={{
            backgroundColor: value,
          }}
        >

          <input
            type="color"
            value={value}
            onChange={(event) =>
              onChange(event.target.value)
            }
            className="
              absolute
              inset-0
              h-full
              w-full
              cursor-pointer
              opacity-0
            "
          />

        </label>


        {/* Information */}

        <div className="min-w-0 flex-1">

          <p
            className="
              text-xs
              font-semibold
              text-[var(--fg)]
            "
          >
            {label}
          </p>

          <p
            className="
              mt-0.5
              text-[10px]
              leading-4
              text-[var(--text-soft)]
            "
          >
            {description}
          </p>

        </div>


        {/* HEX */}

        <input
          type="text"
          value={value}
          maxLength={7}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="
            h-9
            w-[82px]
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--card)]
            px-2
            text-center
            font-mono
            text-[10px]
            font-semibold
            uppercase
            text-[var(--fg)]
            outline-none
            transition
            focus:border-[var(--primary)]
            focus:ring-2
            focus:ring-[var(--brand-primary-soft)]
          "
        />

      </div>

    </div>
  );
}


/* =====================================================
   COMPONENT
===================================================== */

export default function ThemeCustomizer() {

  const {
    palette,
    customPalette,
    setCustomPalette,
    resetCustomPalette,
  } = useTheme();


  /* ===================================================
     LOCAL CUSTOM PALETTE
  =================================================== */

  const currentPalette: CustomThemePalette =
    customPalette ?? {
      name: "Custom",
      primary: palette.primary,
      primaryForeground:
        palette.primaryForeground,

      secondary:
        palette.secondary,
      secondaryForeground:
        palette.secondaryForeground,

      accent:
        palette.accent,
      accentForeground:
        palette.accentForeground,

      success:
        palette.success,
      warning:
        palette.warning,
      danger:
        palette.danger,
      info:
        palette.info,
    };


  /* ===================================================
     UPDATE
  =================================================== */

  const updateColor = (
    key: keyof CustomThemePalette,
    value: string,
  ) => {

    if (key === "name") {
      return;
    }

    setCustomPalette({
      ...currentPalette,
      [key]: value,
      name: "Custom",
    });
  };


  /* ===================================================
     RESET
  =================================================== */

  const handleReset = () => {
    resetCustomPalette();
  };


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <div
      className="
        space-y-5
        rounded-3xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        p-5
        shadow-sm
      "
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className="
          flex
          items-start
          justify-between
          gap-4
        "
      >

        <div className="flex items-center gap-3">

          <div
            className="
              flex
              h-10
              w-10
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
                  ${currentPalette.primary},
                  ${currentPalette.secondary}
                )`,
            }}
          >
            <Palette size={18} />
          </div>


          <div>

            <p
              className="
                text-sm
                font-semibold
                text-[var(--fg)]
              "
            >
              Custom Theme
            </p>

            <p
              className="
                mt-0.5
                text-[11px]
                text-[var(--text-soft)]
              "
            >
              Atur warna aplikasi sesuai kebutuhan Anda.
            </p>

          </div>

        </div>


        {/* CUSTOM STATUS */}

        {customPalette && (

          <span
            className="
              shrink-0
              rounded-full
              border
              border-[var(--primary)]
              bg-[var(--brand-primary-soft)]
              px-2.5
              py-1
              text-[9px]
              font-semibold
              uppercase
              tracking-wider
              text-[var(--primary)]
            "
          >
            Custom
          </span>

        )}

      </div>


      {/* =================================================
          PREVIEW
      ================================================= */}

      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-[var(--border-soft)]
        "
      >

        <div
          className="
            flex
            items-center
            justify-between
            px-4
            py-3
          "
          style={{
            background:
              `linear-gradient(
                135deg,
                ${currentPalette.primary},
                ${currentPalette.secondary}
              )`,
            color:
              currentPalette.primaryForeground,
          }}
        >

          <div>

            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.16em]
                opacity-70
              "
            >
              Preview
            </p>

            <p className="mt-1 text-sm font-semibold">
              Tampilan Tema Anda
            </p>

          </div>


          <div
            className="
              rounded-full
              px-3
              py-1
              text-[9px]
              font-bold
            "
            style={{
              background:
                currentPalette.accent,
              color:
                currentPalette.accentForeground,
            }}
          >
            ACTIVE
          </div>

        </div>


        <div
          className="
            grid
            grid-cols-3
            gap-2
            bg-[var(--surface-soft)]
            p-3
          "
        >

          <div
            className="
              rounded-xl
              px-3
              py-2
              text-center
              text-[9px]
              font-semibold
            "
            style={{
              background:
                currentPalette.success,
              color: "#FFFFFF",
            }}
          >
            Success
          </div>

          <div
            className="
              rounded-xl
              px-3
              py-2
              text-center
              text-[9px]
              font-semibold
            "
            style={{
              background:
                currentPalette.warning,
              color: "#FFFFFF",
            }}
          >
            Warning
          </div>

          <div
            className="
              rounded-xl
              px-3
              py-2
              text-center
              text-[9px]
              font-semibold
            "
            style={{
              background:
                currentPalette.danger,
              color: "#FFFFFF",
            }}
          >
            Danger
          </div>

        </div>

      </div>


      {/* =================================================
          MAIN COLORS
      ================================================= */}

      <div className="space-y-3">

        <div>

          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Warna Utama
          </p>

          <p
            className="
              mt-1
              text-[11px]
              text-[var(--text-muted)]
            "
          >
            Warna yang paling sering digunakan aplikasi.
          </p>

        </div>


        <ColorField
          label="Primary"
          description="Button, link, active state, dan aksen utama."
          value={currentPalette.primary}
          onChange={(value) =>
            updateColor(
              "primary",
              value,
            )
          }
        />


        <ColorField
          label="Secondary"
          description="Warna pendamping dan gradient."
          value={currentPalette.secondary}
          onChange={(value) =>
            updateColor(
              "secondary",
              value,
            )
          }
        />


        <ColorField
          label="Accent"
          description="Highlight dan elemen penekanan."
          value={currentPalette.accent}
          onChange={(value) =>
            updateColor(
              "accent",
              value,
            )
          }
        />

      </div>


      {/* =================================================
          SEMANTIC COLORS
      ================================================= */}

      <div className="space-y-3">

        <div>

          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-[var(--text-soft)]
            "
          >
            Status & Informasi
          </p>

          <p
            className="
              mt-1
              text-[11px]
              text-[var(--text-muted)]
            "
          >
            Warna untuk status dan informasi sistem.
          </p>

        </div>


        <ColorField
          label="Success"
          description="Berhasil, aktif, tersedia."
          value={currentPalette.success}
          onChange={(value) =>
            updateColor(
              "success",
              value,
            )
          }
        />


        <ColorField
          label="Warning"
          description="Peringatan dan perhatian."
          value={currentPalette.warning}
          onChange={(value) =>
            updateColor(
              "warning",
              value,
            )
          }
        />


        <ColorField
          label="Danger"
          description="Error, gagal, dan tindakan berbahaya."
          value={currentPalette.danger}
          onChange={(value) =>
            updateColor(
              "danger",
              value,
            )
          }
        />


        <ColorField
          label="Info"
          description="Informasi tambahan dan pemberitahuan."
          value={currentPalette.info}
          onChange={(value) =>
            updateColor(
              "info",
              value,
            )
          }
        />

      </div>


      {/* =================================================
          ACTIONS
      ================================================= */}

      <div
        className="
          flex
          flex-col-reverse
          gap-2
          border-t
          border-[var(--border-soft)]
          pt-4
          sm:flex-row
          sm:justify-end
        "
      >

        <button
          type="button"
          onClick={handleReset}
          className="
            inline-flex
            h-10
            items-center
            justify-center
            gap-2
            rounded-xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            px-4
            text-xs
            font-semibold
            text-[var(--fg)]
            transition
            hover:border-[var(--primary)]
            hover:text-[var(--primary)]
          "
        >

          <RotateCcw size={14} />

          Reset ke Preset

        </button>


        <button
          type="button"
          onClick={() =>
            setCustomPalette({
              ...currentPalette,
              name: "Custom",
            })
          }
          className="
            inline-flex
            h-10
            items-center
            justify-center
            gap-2
            rounded-xl
            px-5
            text-xs
            font-semibold
            text-white
            shadow-lg
            transition
            hover:brightness-110
            active:scale-[0.98]
          "
          style={{
            background:
              `linear-gradient(
                135deg,
                ${currentPalette.primary},
                ${currentPalette.secondary}
              )`,
          }}
        >

          <Save size={14} />

          Gunakan Custom Theme

        </button>

      </div>

    </div>
  );
}