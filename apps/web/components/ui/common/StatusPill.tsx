//=============================================
// apps\web\components\ui\common\StatusPill.tsx
//=============================================

"use client";

import { ReactNode } from "react";

type PresetStatus =
  | "active"
  | "inactive"
  | "pending"
  | "approved"
  | "rejected"
  | "draft"
  | "published"
  | "success"
  | "warning"
  | "danger"
  | "info";

type ColorVariant =
  | "gray"
  | "blue"
  | "green"
  | "red"
  | "yellow"
  | "orange"
  | "amber"
  | "purple"
  | "emerald"
  | "rose";

type VariantStyle = "soft" | "solid" | "outline";

type Size = "xs" | "sm" | "md";

type StatusValue = boolean | PresetStatus | string;

type StatusPillProps = {
  status?: StatusValue;
  active?: boolean;
  color?: ColorVariant;
  label?: string;
  children?: ReactNode;
  icon?: ReactNode;
  size?: Size;
  variant?: VariantStyle;
  className?: string;
};

export default function StatusPill({
  status,
  active,
  color,
  label,
  children,
  icon,
  size = "sm",
  variant = "soft",
  className = "",
}: StatusPillProps) {
  // ================= NORMALISASI =================
  let normalized: string;

  if (typeof status === "boolean") {
    normalized = status ? "active" : "inactive";
  } else if (typeof active === "boolean") {
    normalized = active ? "active" : "inactive";
  } else if (typeof status === "string") {
    normalized = status.toLowerCase();
  } else {
    normalized = "inactive";
  }

  // ================= PRESET MAP =================
  const presetMap: Record<PresetStatus, { label: string; color: ColorVariant }> =
    {
      active: { label: "Aktif", color: "green" },
      inactive: { label: "Nonaktif", color: "gray" },
      pending: { label: "Menunggu", color: "yellow" },
      approved: { label: "Disetujui", color: "blue" },
      rejected: { label: "Ditolak", color: "red" },
      draft: { label: "Draft", color: "gray" },
      published: { label: "Publish", color: "emerald" },
      success: { label: "Success", color: "green" },
      warning: { label: "Warning", color: "orange" },
      danger: { label: "Danger", color: "red" },
      info: { label: "Info", color: "blue" },
    };

  const preset = presetMap[normalized as PresetStatus];

  const finalLabel =
    children ?? label ?? preset?.label ?? normalized;
  const finalColor: ColorVariant =
    color ?? preset?.color ?? "gray";

  // ================= COLOR SYSTEM =================
  const colorStyles: Record<
    ColorVariant,
    { soft: string; solid: string; outline: string }
  > = {
    gray: {
      soft:
        "bg-gray-100 text-gray-600 border-gray-200 dark:bg-white/5 dark:text-gray-300 dark:border-white/10",
      solid:
        "bg-gray-600 text-white border-gray-600",
      outline:
        "bg-transparent text-gray-600 border-gray-300 dark:text-gray-300 dark:border-white/20",
    },
    blue: {
      soft:
        "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20",
      solid:
        "bg-blue-600 text-white border-blue-600",
      outline:
        "bg-transparent text-blue-600 border-blue-400 dark:text-blue-300 dark:border-blue-400/40",
    },
    green: {
      soft:
        "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-300 dark:border-green-500/20",
      solid:
        "bg-green-600 text-white border-green-600",
      outline:
        "bg-transparent text-green-600 border-green-400 dark:text-green-300 dark:border-green-400/40",
    },
    red: {
      soft:
        "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20",
      solid:
        "bg-red-600 text-white border-red-600",
      outline:
        "bg-transparent text-red-600 border-red-400 dark:text-red-300 dark:border-red-400/40",
    },
    yellow: {
      soft:
        "bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-300 dark:border-yellow-500/20",
      solid:
        "bg-yellow-500 text-white border-yellow-500",
      outline:
        "bg-transparent text-yellow-600 border-yellow-400 dark:text-yellow-300 dark:border-yellow-400/40",
    },
    orange: {
      soft:
        "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/20",
      solid:
        "bg-orange-600 text-white border-orange-600",
      outline:
        "bg-transparent text-orange-600 border-orange-400 dark:text-orange-300 dark:border-orange-400/40",
    },
      amber: {
        soft:
          "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
        solid:
          "bg-amber-600 text-white border-amber-600",
        outline:
          "bg-transparent text-amber-600 border-amber-400 dark:text-amber-300 dark:border-amber-400/40",
      },    
    purple: {
      soft:
        "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/20",
      solid:
        "bg-purple-600 text-white border-purple-600",
      outline:
        "bg-transparent text-purple-600 border-purple-400 dark:text-purple-300 dark:border-purple-400/40",
    },
    emerald: {
      soft:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
      solid:
        "bg-emerald-600 text-white border-emerald-600",
      outline:
        "bg-transparent text-emerald-600 border-emerald-400 dark:text-emerald-300 dark:border-emerald-400/40",
    },
    rose: {
      soft:
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20",
      solid:
        "bg-rose-600 text-white border-rose-600",
      outline:
        "bg-transparent text-rose-600 border-rose-400 dark:text-rose-300 dark:border-rose-400/40",
    },
  };

  const sizeStyles: Record<Size, string> = {
    xs: "text-[10px] px-2 py-0.5",
    sm: "text-xs px-2.5 py-0.5",
    md: "text-sm px-3 py-1",
  };

  const style = colorStyles[finalColor]?.[variant] ?? colorStyles.gray.soft;

  // ================= RENDER =================
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full font-medium border transition-all",
        sizeStyles[size],
        style,
        className,
      ].join(" ")}
    >
      {icon && <span className="opacity-80">{icon}</span>}
      {finalLabel}
    </span>
  );
}