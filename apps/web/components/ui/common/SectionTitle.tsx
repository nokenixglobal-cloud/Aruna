//========================================================
// D:\aruna\apps\web\components\ui\common\SectionTitle.tsx
//========================================================

"use client";

import React from "react";
import clsx from "clsx";

interface SectionTitleProps {
  title: string;
  subtitle?: string;          // 🔥 baru (yang dipakai di page)
  description?: string;       // 🔥 lama tetap hidup
  divider?: boolean;
  variant?: "default" | "subtle" | "bold";
  className?: string;
}

export const SectionTitle: React.FC<SectionTitleProps> = ({
  title,
  subtitle,
  description,
  divider = true,
  variant = "default",
  className,
}) => {
  const text = subtitle ?? description; // 🔥 dukung dua nama prop

  return (
    <div className={clsx("mb-6", className)}>
      <div className="flex flex-col gap-1">
        <h2
          className={clsx(
            "tracking-tight",
            variant === "default" &&
              "text-lg font-semibold text-gray-900 dark:text-gray-100",
            variant === "subtle" &&
              "text-base font-medium text-gray-700 dark:text-gray-300",
            variant === "bold" &&
              "text-xl font-bold text-gray-950 dark:text-white"
          )}
        >
          {title}
        </h2>

        {text && (
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-2xl">
            {text}
          </p>
        )}
      </div>

      {divider && (
        <div className="mt-4 h-px w-full bg-gradient-to-r from-gray-200/80 via-gray-300/40 to-transparent dark:from-gray-700/60 dark:via-gray-600/30 dark:to-transparent" />
      )}
    </div>
  );
};

export default SectionTitle;
