"use client";

//====================================================================
// apps\web\shared\unit-features\penjualan\components\payment\PaymentBackButton.tsx
//====================================================================

import {
  ArrowLeft,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";

import { useTheme } from "@/components/ui/theme";

/* =====================================================
   PROPS
===================================================== */

interface PaymentBackButtonProps {
  onClick: () => void;

  label?: string;

  className?: string;
}

/* =====================================================
   COMPONENT
===================================================== */

export default function PaymentBackButton({
  onClick,
  label = "Kembali",
  className,
}: PaymentBackButtonProps) {

  const {
    palette,
  } = useTheme();

  return (
    <ActionButton
      type="button"
      variant="ghost"
      aria-label={label}
      onClick={onClick}
      className={`
        group
        relative
        flex
        h-12
        items-center
        justify-center
        gap-2.5
        overflow-hidden
        rounded-2xl
        border
        border-[var(--border-soft)]
        bg-[var(--card)]
        px-5
        text-[var(--fg)]
        shadow-sm
        backdrop-blur-xl
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:border-[var(--primary)]
        hover:shadow-lg
        active:translate-y-0
        active:scale-[0.98]
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-[var(--primary)]
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[var(--card)]
        ${className ?? ""}
      `}
    >

      {/* =================================================
          PREMIUM GLOW
      ================================================= */}

      <span
        aria-hidden="true"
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
              circle at 15% 50%,
              ${palette.primary}18,
              transparent 55%
            )
          `,
        }}
      />


      {/* =================================================
          TOP ACCENT
      ================================================= */}

      <span
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          left-1/2
          top-0
          h-px
          w-1/2
          -translate-x-1/2
          opacity-60
          transition-all
          duration-300
          group-hover:w-3/4
          group-hover:opacity-100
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
          ICON CONTAINER
      ================================================= */}

      <span
        className="
          relative
          z-10
          flex
          h-7
          w-7
          items-center
          justify-center
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--surface-soft)]
          transition-all
          duration-300
          group-hover:-translate-x-0.5
          group-hover:border-[var(--primary)]
          group-hover:bg-[var(--brand-primary-soft)]
        "
      >

        <ArrowLeft
          size={16}
          strokeWidth={2.2}
          className="
            transition-transform
            duration-300
            group-hover:-translate-x-0.5
          "
          style={{
            color:
              palette.primary,
          }}
        />

      </span>


      {/* =================================================
          LABEL
      ================================================= */}

      <span
        className="
          relative
          z-10
          text-xs
          font-semibold
          tracking-tight
          text-[var(--fg)]
          transition-colors
          duration-300
          group-hover:text-[var(--primary)]
        "
      >
        {label}
      </span>


      {/* =================================================
          RIGHT MICRO ACCENT
      ================================================= */}

      <span
        aria-hidden="true"
        className="
          relative
          z-10
          ml-0.5
          h-1
          w-1
          rounded-full
          opacity-40
          transition-all
          duration-300
          group-hover:scale-125
          group-hover:opacity-100
        "
        style={{
          background:
            palette.accent,
        }}
      />

    </ActionButton>
  );
}
