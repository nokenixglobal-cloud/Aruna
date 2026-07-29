//========================================================
// D:\aruna\apps\web\components\ui\common\KeyValueRow.tsx
//========================================================

"use client";

import React from "react";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: string | number;
  highlight?: boolean;
  bold?: boolean;
  muted?: boolean;
  borderTop?: boolean;
  className?: string;
};

export default function KeyValueRow({
  label,
  value,
  highlight,
  bold,
  muted,
  borderTop,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "flex items-center justify-between py-0.5 text-sm leading-tight",
        borderTop && "mt-2 pt-3 border-t border-slate-200 dark:border-slate-700",
        className
      )}
    >
      <span
        className={cn(
          "text-slate-600 dark:text-slate-400",
          muted && "opacity-60",
          highlight && "text-primary font-semibold"
        )}
      >
        {label}
      </span>

      <span
        className={cn(
          "text-slate-800 dark:text-slate-100",
          bold && "font-semibold",
          highlight && "text-primary text-base font-bold"
        )}
      >
        {value}
      </span>
    </div>
  );
}
