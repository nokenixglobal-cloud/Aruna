//==============================================
// apps\web\components\ui\common\KeyValueRow.tsx
//==============================================

"use client";

import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string | number;

  /**
   * Menggunakan warna utama theme.
   */
  highlight?: boolean;

  /**
   * Membuat value lebih tebal.
   */
  bold?: boolean;

  /**
   * Mengurangi opacity label/value.
   */
  muted?: boolean;

  /**
   * Menambahkan separator di bagian atas.
   */
  borderTop?: boolean;

  className?: string;
};

export default function KeyValueRow({
  label,
  value,
  highlight = false,
  bold = false,
  muted = false,
  borderTop = false,
  className,
}: Props) {
  return (
    <div
      className={cn(
        // =================================================
        // BASE
        // =================================================
        "flex items-center justify-between gap-4 py-0.5 text-sm leading-tight",

        // =================================================
        // BORDER
        // =================================================
        borderTop &&
          "mt-2 border-t border-[var(--border-soft)] pt-3",

        className,
      )}
    >
      {/* =================================================
          LABEL
      ================================================= */}

      <span
        className={cn(
          "min-w-0 truncate text-[var(--text-soft)]",

          muted &&
            "opacity-60",

          highlight &&
            "font-semibold text-[var(--brand-primary)]",
        )}
      >
        {label}
      </span>


      {/* =================================================
          VALUE
      ================================================= */}

      <span
        className={cn(
          "min-w-0 truncate text-right text-[var(--fg)]",

          bold &&
            "font-semibold",

          muted &&
            "opacity-60",

          highlight &&
            "text-base font-bold text-[var(--brand-primary)]",
        )}
      >
        {value}
      </span>
    </div>
  );
}