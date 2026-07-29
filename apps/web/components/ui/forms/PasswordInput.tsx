//========================================================
// D:\aruna\apps\web\components\ui\forms\PasswordInput.tsx
//========================================================

"use client";

import { useState } from "react";
import TextInput from "./TextInput";

// =====================================================
// PasswordInput — Aruna Super Titan
// Neon Electric-Blue Toggle Icon + Controlled Input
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
  const [show, setShow] = useState(false);

  const cx = (...classes: string[]) => classes.filter(Boolean).join(" ");

  return (
    <div className="relative">
      <TextInput
        type={show ? "text" : "password"}
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        minLength={minLength}
        className={cx(
          "pr-12",
          className
        )}
        required
        {...props}
      />

      {/* === Toggle Icon === */}
      <button
        type="button"
        onClick={() => setShow(!show)}
        className={cx(
          "absolute right-3 top-1/2 -translate-y-1/2",
          "transition-colors duration-300",
          "text-blue-400 hover:text-blue-300 active:text-blue-500"
        )}
      >
        {show ? (
          // EYE OPEN — electric blue neon
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
            fill="none"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
            />
          </svg>
        ) : (
          // EYE CLOSED — electric blue neon
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
            viewBox="0 0 24 24"
            strokeWidth="2"
            stroke="currentColor"
            fill="none"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.477 10.48a3 3 0 014.244 4.243M6.228 6.228A9.956 9.956 0 002.458 12c1.274 
              4.057 5.064 7 9.542 7a10.05 10.05 0 001.875-.175M9.88 14.12l-3.652 
              3.652M14.12 9.88l3.652-3.652"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
