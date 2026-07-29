//======================================================
// D:\aruna\apps\web\components\ui\common\PageHeader.tsx
//======================================================

"use client";

import React, { ReactNode, isValidElement } from "react";
import { LucideIcon } from "lucide-react";
import clsx from "clsx";

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  breadcrumb?: ReactNode;
  backButton?: ReactNode;
  bottomBorder?: boolean;
  centered?: boolean;

  /** icon bisa JSX atau component (lucide) */
  icon?: ReactNode | LucideIcon;

  gradient?: boolean;
  actions?: ReactNode;
  className?: string;
};

export default function PageHeader({
  title,
  subtitle,
  badge,
  breadcrumb,
  backButton,
  bottomBorder = false,
  centered,
  icon,
  gradient,
  actions,
  className,
}: PageHeaderProps) {
  /** 🔥 AUTO HANDLE ICON (component → element) */
  const renderIcon = () => {
    if (!icon) return null;

    if (isValidElement(icon)) {
      return icon;
    }

    if (typeof icon === "function") {
      const IconComp = icon as LucideIcon;
      return <IconComp size={22} />;
    }

    return null;
  };

  return (
    <div
      className={clsx(
        "w-full px-4 flex gap-3 min-h-[64px]",
        centered
          ? "flex-col items-center justify-center text-center"
          : "flex-col md:flex-row md:items-center md:justify-between",
        bottomBorder && "border-b border-[var(--border-soft)]",
        gradient &&
          "rounded-2xl p-6 bg-gradient-to-br from-[var(--brand-primary-soft)] to-white/40 dark:to-neutral-900/40",
        className
      )}
    >
      {/* LEFT */}
      <div className={clsx("flex flex-col", centered && "items-center")}>
        {breadcrumb && (
          <div className="mb-1 text-sm text-[var(--text-muted)]">
            {breadcrumb}
          </div>
        )}

        <div className={clsx("flex items-center gap-2", centered && "justify-center")}>
          {backButton}

          {icon && (
            <div className="text-[var(--brand-primary)] opacity-90">
              {renderIcon()}
            </div>
          )}

          <h1 className="text-xl md:text-2xl font-bold tracking-tight select-none text-[var(--brand-primary)]">
            {title}
          </h1>

          {badge && (
            <span className="text-[10px] px-2 py-[2px] rounded-full font-semibold uppercase tracking-wide bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]">
              {badge}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-sm mt-1 leading-relaxed select-none text-[var(--text-soft)]">
            {subtitle}
          </p>
        )}
      </div>

      {/* RIGHT */}
      {!centered && actions && (
        <div className="flex items-center gap-2 mt-2 md:mt-0">{actions}</div>
      )}
    </div>
  );
}
