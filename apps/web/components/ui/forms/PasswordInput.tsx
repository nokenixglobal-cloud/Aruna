//===============================================
// apps/web/components/ui/forms/PasswordInput.tsx
//===============================================

"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import TextInput from "./TextInput";

// =====================================================
// PasswordInput — Aruna Titan Theme System
// Dynamic Theme Color + Light / Dark Compatible
// =====================================================

export default function PasswordInput({
  value,
  onChange,
  placeholder,
  name = "password",
  minLength = 8,
  className = "",
  ...props
}: any) {

  // ===================================================
  // STATE
  // ===================================================

  const [show, setShow] =
    useState(false);

  // ===================================================
  // CLASS HELPER
  // ===================================================

  const cx = (
    ...classes: string[]
  ) =>
    classes
      .filter(Boolean)
      .join(" ");

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <div className="relative">

      {/* =================================================
          INPUT
      ================================================= */}

      <TextInput
        type={
          show
            ? "text"
            : "password"
        }

        name={name}

        value={value}

        placeholder={
          placeholder
        }

        onChange={
          onChange
        }

        minLength={
          minLength
        }

        className={cx(
          "pr-12",
          className,
        )}

        required

        {...props}
      />

      {/* =================================================
          PASSWORD TOGGLE
      ================================================= */}

      <button
        type="button"
        onClick={() =>
          setShow(
            (current) =>
              !current,
          )
        }
        aria-label={
          show
            ? "Sembunyikan password"
            : "Tampilkan password"
        }
        title={
          show
            ? "Sembunyikan password"
            : "Tampilkan password"
        }
        className="
          absolute
          right-3
          top-1/2
          -translate-y-1/2

          flex
          h-9
          w-9
          items-center
          justify-center

          rounded-xl

          text-[var(--text-soft)]

          transition-all
          duration-200

          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]

          focus:outline-none
          focus:ring-2
          focus:ring-[var(--brand-primary-soft)]

          active:scale-95

          disabled:pointer-events-none
          disabled:opacity-50
        "
      >

        {/* =================================================
            ICON
        ================================================= */}

        {show ? (

          <Eye
            size={19}
            strokeWidth={2}
            className="
              transition-all
              duration-200
            "
          />

        ) : (

          <EyeOff
            size={19}
            strokeWidth={2}
            className="
              transition-all
              duration-200
            "
          />

        )}

      </button>

    </div>
  );
}