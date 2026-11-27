//=============================================
// apps\web\components\ui\forms\FormSection.tsx
//=============================================

"use client";

import type { LucideIcon } from "lucide-react";
import clsx from "clsx";

import SectionTitle from "@/components/ui/common/SectionTitle";
import IconWrapper from "@/components/ui/common/IconWrapper";

interface FormSectionProps {
  title: string;
  subtitle?: React.ReactNode;

  icon?: LucideIcon;

  iconVariant?:
    | "slate"
    | "gray"
    | "zinc"
    | "neutral"
    | "stone"
    | "red"
    | "orange"
    | "amber"
    | "yellow"
    | "lime"
    | "green"
    | "emerald"
    | "teal"
    | "cyan"
    | "sky"
    | "blue"
    | "indigo"
    | "violet"
    | "purple"
    | "fuchsia"
    | "pink"
    | "rose"
    | "primary"
    | "secondary"
    | "accent"
    | "success"
    | "warning"
    | "danger"
    | "info";

  children: React.ReactNode;

  className?: string;
  subtitleClassName?: string;

  /**
   * SectionTitle sudah memiliki divider.
   * false jika section ingin tampil lebih compact.
   */
  divider?: boolean;

  /**
   * Visual hierarchy dari SectionTitle.
   */
  variant?: "default" | "subtle" | "bold";

  /**
   * Padding internal optional.
   */
  bordered?: boolean;
}

export default function FormSection({
  title,
  subtitle,
  icon: Icon,
  iconVariant = "primary",
  children,
  className,
  subtitleClassName,
  divider = true,
  variant = "default",
  bordered = false,
}: FormSectionProps) {
  return (
    <section
      className={clsx(
        "space-y-6",
        bordered && [
          "rounded-2xl",
          "border",
          "border-[var(--border-soft)]",
          "bg-[var(--surface)]",
          "p-5",
          "sm:p-6",
        ],
        className,
      )}
    >
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        className={clsx(
          "flex items-start gap-3",
          Icon && "min-h-10",
        )}
      >
        {Icon && (
          <IconWrapper
            icon={Icon}
            variant={iconVariant}
            size={18}
          />
        )}

        <div className="min-w-0 flex-1">
          <SectionTitle
            title={title}
            subtitle={subtitle}
            divider={divider}
            variant={variant}
            subtitleClassName={subtitleClassName}
            className="mb-0"
          />
        </div>
      </div>

      {/* =================================================
          FORM CONTENT
      ================================================= */}

      <div className="min-w-0">
        {children}
      </div>
    </section>
  );
}
