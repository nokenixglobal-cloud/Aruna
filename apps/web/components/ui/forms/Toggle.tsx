//====================================================
// apps/web/components/ui/forms/Toggle.tsx
//====================================================

"use client";

import React, {
  forwardRef,
} from "react";
import clsx from "clsx";
import {
  Check,
  Loader2,
} from "lucide-react";


/* =====================================================
   TYPES
===================================================== */

export type ToggleSize =
  | "sm"
  | "md"
  | "lg";

export type ToggleVariant =
  | "default"
  | "success"
  | "primary"
  | "danger";

export interface ToggleProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    "onChange"
  > {

  checked: boolean;

  onCheckedChange: (
    checked: boolean,
  ) => void;

  size?: ToggleSize;

  variant?: ToggleVariant;

  loading?: boolean;

  showIcon?: boolean;

  label?: string;

}


/* =====================================================
   VARIANT CONFIG
===================================================== */

const VARIANT_MAP: Record<
  ToggleVariant,
  {
    active: string;
    inactive: string;
    icon: string;
    ring: string;
  }
> = {

  default: {
    active:
      "bg-[var(--primary)]",

    inactive:
      "bg-[var(--border-soft)]",

    icon:
      "text-[var(--primary)]",

    ring:
      "focus-visible:ring-[var(--primary)]",
  },

  primary: {
    active:
      "bg-[var(--primary)]",

    inactive:
      "bg-[var(--border-soft)]",

    icon:
      "text-[var(--primary)]",

    ring:
      "focus-visible:ring-[var(--primary)]",
  },

  success: {
    active:
      "bg-[var(--success)] [background-image:linear-gradient(180deg,color-mix(in_srgb,var(--success)_82%,var(--surface)),var(--success))]",

    inactive:
      "bg-[var(--border-soft)]",

    icon:
      "text-[var(--success)]",

    ring:
      "focus-visible:ring-[var(--success)]",
  },

  danger: {
    active:
      "bg-[var(--danger)]",

    inactive:
      "bg-[var(--border-soft)]",

    icon:
      "text-[var(--danger)]",

    ring:
      "focus-visible:ring-[var(--danger)]",
  },

};


/* =====================================================
   SIZE CONFIG
===================================================== */

const SIZE_MAP: Record<
  ToggleSize,
  {
    track: string;
    thumb: string;
    translate: string;
    icon: number;
  }
> = {

  sm: {
    track:
      "h-5 w-9 p-0.5",

    thumb:
      "h-4 w-4",

    translate:
      "translate-x-4",

    icon:
      9,
  },

  md: {
    track:
      "h-7 w-12 p-1",

    thumb:
      "h-5 w-5",

    translate:
      "translate-x-5",

    icon:
      11,
  },

  lg: {
    track:
      "h-8 w-14 p-1",

    thumb:
      "h-6 w-6",

    translate:
      "translate-x-6",

    icon:
      13,
  },

};


/* =====================================================
   COMPONENT
===================================================== */

const Toggle = forwardRef<
  HTMLButtonElement,
  ToggleProps
>(function Toggle({

  checked,

  onCheckedChange,

  size = "md",

  variant = "success",

  loading = false,

  showIcon = true,

  label,

  disabled = false,

  className,

  type = "button",

  ...props

}, ref) {

  const isDisabled =
    disabled || loading;

  const variantConfig =
    VARIANT_MAP[variant];

  const sizeConfig =
    SIZE_MAP[size];


  /* ===================================================
     CLICK
  =================================================== */

  const handleClick = () => {

    if (isDisabled) {
      return;
    }

    onCheckedChange(
      !checked,
    );

  };


  /* ===================================================
     RENDER
  =================================================== */

  return (

    <button
      {...props}

      ref={ref}

      type={type}

      role="switch"

      aria-checked={
        checked
      }

      aria-label={
        props["aria-label"] ??
        label ??
        undefined
      }

      disabled={
        isDisabled
      }

      onClick={
        handleClick
      }

      className={clsx(

        `
          group
          inline-flex
          shrink-0
          items-center
          rounded-full
          inset-shadow-sm

          transition-[background-color,scale]
          motion-reduce:transition-none
          duration-300
          ease-out

          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-offset-2
          focus-visible:ring-offset-[var(--bg)]

          disabled:cursor-not-allowed
          disabled:opacity-50

          enabled:active:scale-[0.96]
        `,

        sizeConfig.track,

        checked
          ? variantConfig.active
          : variantConfig.inactive,

        variantConfig.ring,

        className,

      )}

    >

      {/* ===============================================
          THUMB
      =============================================== */}

      <span
        aria-hidden="true"
        className={clsx(

          `
            flex
            shrink-0
            items-center
            justify-center
            rounded-full

            bg-[var(--surface)]

            shadow-sm
            ring-1
            ring-[var(--border-soft)]

            transition-[transform,translate,box-shadow]
            motion-reduce:transition-none
            duration-200
            ease-out

            group-hover:shadow-md
          `,

          sizeConfig.thumb,

          checked
            ? sizeConfig.translate
            : "translate-x-0",

        )}

      >

        {loading ? (

          <Loader2
            size={
              sizeConfig.icon
            }
            className="
              animate-spin
              text-[var(--text-muted)]
            "
          />

        ) : showIcon &&
          checked ? (

          <Check
            size={
              sizeConfig.icon
            }
            strokeWidth={3}
            className={
              variantConfig.icon
            }
          />

        ) : null}

      </span>

    </button>

  );

});

Toggle.displayName =
  "Toggle";


export default Toggle;

