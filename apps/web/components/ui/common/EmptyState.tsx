//======================================================
// D:\aruna\apps\web\components\ui\common\EmptyState.tsx
//======================================================

"use client";

import React from "react";
import clsx from "clsx";
import ActionButton from "@/components/ui/buttons/ActionButton";

type EmptyStateVariant = "default" | "compact" | "dashed";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;

  /** Simple action */
  actionLabel?: string;
  onAction?: () => void;

  /** Advanced / custom action (override actionLabel) */
  action?: React.ReactNode;

  variant?: EmptyStateVariant;
  className?: string;
};

export default function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  action,
  variant = "default",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={clsx(
        `
        flex flex-col items-center justify-center
        text-center gap-3
        `,
        variant === "default" && "py-16",
        variant === "compact" && "py-10",
        variant === "dashed" &&
          `
          py-16 rounded-2xl
          border-2 border-dashed
          border-gray-300/50 dark:border-white/10
          `,
        className
      )}
    >
      {icon && (
        <div
          className={clsx(
            `
            flex items-center justify-center
            w-14 h-14 rounded-2xl
            text-gray-500
            `,
            variant === "dashed"
              ? "bg-transparent"
              : "bg-white/70 dark:bg-white/10 border border-gray-300/40 dark:border-white/10"
          )}
        >
          {icon}
        </div>
      )}

      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
          {description}
        </p>
      )}

      {/* ACTION AREA */}
      {(action || actionLabel) && (
        <div className="mt-4">
          {action ? (
            action
          ) : (
            <ActionButton onClick={onAction} size="sm">
              {actionLabel}
            </ActionButton>
          )}
        </div>
      )}
    </div>
  );
}
