//=============================================
// apps/web/components/ui/common/StatusPill.tsx
//=============================================

"use client";

import type { ReactNode } from "react";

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

type VariantStyle =
  | "soft"
  | "solid"
  | "outline";

type Size =
  | "xs"
  | "sm"
  | "md";

type StatusValue =
  | boolean
  | PresetStatus
  | string;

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

// =====================================================
// PRESET MAP
// =====================================================

const PRESET_MAP: Record<
  PresetStatus,
  {
    label: string;
    color: ColorVariant;
  }
> = {
  active: {
    label: "Aktif",
    color: "green",
  },

  inactive: {
    label: "Nonaktif",
    color: "gray",
  },

  pending: {
    label: "Menunggu",
    color: "yellow",
  },

  approved: {
    label: "Disetujui",
    color: "blue",
  },

  rejected: {
    label: "Ditolak",
    color: "red",
  },

  draft: {
    label: "Draft",
    color: "gray",
  },

  published: {
    label: "Publish",
    color: "emerald",
  },

  success: {
    label: "Success",
    color: "green",
  },

  warning: {
    label: "Warning",
    color: "orange",
  },

  danger: {
    label: "Danger",
    color: "red",
  },

  info: {
    label: "Info",
    color: "blue",
  },
};

// =====================================================
// COMPONENT
// =====================================================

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

  // ===================================================
  // NORMALISASI STATUS
  // ===================================================

  let normalized: string;

  if (typeof status === "boolean") {
    normalized = status
      ? "active"
      : "inactive";
  } else if (
    typeof active === "boolean"
  ) {
    normalized = active
      ? "active"
      : "inactive";
  } else if (
    typeof status === "string"
  ) {
    normalized =
      status.toLowerCase();
  } else {
    normalized = "inactive";
  }

  // ===================================================
  // PRESET
  // ===================================================

  const preset =
    PRESET_MAP[
      normalized as PresetStatus
    ];

  const finalLabel =
    children ??
    label ??
    preset?.label ??
    normalized;

  const finalColor: ColorVariant =
    color ??
    preset?.color ??
    "gray";

  // ===================================================
  // THEME COLOR SYSTEM
  // ===================================================
  //
  // Brand color mengikuti ThemeProvider.
  //
  // Semantic colors tetap stabil:
  // success / warning / danger / info
  //
  // sehingga arti status tidak berubah
  // walaupun user mengganti theme.
  // ===================================================

  const colorStyles: Record<
    ColorVariant,
    {
      soft: string;
      solid: string;
      outline: string;
    }
  > = {

    // =================================================
    // GRAY
    // =================================================

    gray: {
      soft: `
        bg-[var(--surface-soft)]
        text-[var(--text-soft)]
        border-[var(--border-soft)]
        dark:bg-white/[0.04]
      `,

      solid: `
        bg-[var(--fg)]
        text-[var(--bg)]
        border-[var(--fg)]
      `,

      outline: `
        bg-transparent
        text-[var(--text-soft)]
        border-[var(--border-soft)]
      `,
    },

    // =================================================
    // BLUE
    // =================================================

    blue: {
      soft: `
        bg-[var(--brand-primary-soft)]
        text-[var(--brand-primary)]
        border-[var(--brand-primary-soft)]
      `,

      solid: `
        bg-[var(--primary)]
        text-[var(--primary-foreground)]
        border-[var(--primary)]
      `,

      outline: `
        bg-transparent
        text-[var(--primary)]
        border-[var(--primary)]
      `,
    },

    // =================================================
    // GREEN
    // =================================================

    green: {
      soft: `
        bg-emerald-500/10
        text-emerald-600
        border-emerald-500/20
        dark:text-emerald-300
      `,

      solid: `
        bg-emerald-600
        text-white
        border-emerald-600
      `,

      outline: `
        bg-transparent
        text-emerald-600
        border-emerald-400
        dark:text-emerald-300
        dark:border-emerald-400/40
      `,
    },

    // =================================================
    // RED
    // =================================================

    red: {
      soft: `
        bg-red-500/10
        text-red-600
        border-red-500/20
        dark:text-red-300
      `,

      solid: `
        bg-red-600
        text-white
        border-red-600
      `,

      outline: `
        bg-transparent
        text-red-600
        border-red-400
        dark:text-red-300
        dark:border-red-400/40
      `,
    },

    // =================================================
    // YELLOW
    // =================================================

    yellow: {
      soft: `
        bg-yellow-500/10
        text-yellow-700
        border-yellow-500/20
        dark:text-yellow-300
      `,

      solid: `
        bg-yellow-500
        text-white
        border-yellow-500
      `,

      outline: `
        bg-transparent
        text-yellow-600
        border-yellow-400
        dark:text-yellow-300
        dark:border-yellow-400/40
      `,
    },

    // =================================================
    // ORANGE
    // =================================================

    orange: {
      soft: `
        bg-orange-500/10
        text-orange-700
        border-orange-500/20
        dark:text-orange-300
      `,

      solid: `
        bg-orange-600
        text-white
        border-orange-600
      `,

      outline: `
        bg-transparent
        text-orange-600
        border-orange-400
        dark:text-orange-300
        dark:border-orange-400/40
      `,
    },

    // =================================================
    // AMBER
    // =================================================

    amber: {
      soft: `
        bg-amber-500/10
        text-amber-700
        border-amber-500/20
        dark:text-amber-300
      `,

      solid: `
        bg-amber-600
        text-white
        border-amber-600
      `,

      outline: `
        bg-transparent
        text-amber-600
        border-amber-400
        dark:text-amber-300
        dark:border-amber-400/40
      `,
    },

    // =================================================
    // PURPLE
    // =================================================

    purple: {
      soft: `
        bg-purple-500/10
        text-purple-700
        border-purple-500/20
        dark:text-purple-300
      `,

      solid: `
        bg-purple-600
        text-white
        border-purple-600
      `,

      outline: `
        bg-transparent
        text-purple-600
        border-purple-400
        dark:text-purple-300
        dark:border-purple-400/40
      `,
    },

    // =================================================
    // EMERALD
    // =================================================

    emerald: {
      soft: `
        bg-[var(--brand-primary-soft)]
        text-[var(--brand-primary)]
        border-[var(--brand-primary-soft)]
      `,

      solid: `
        bg-[var(--primary)]
        text-[var(--primary-foreground)]
        border-[var(--primary)]
      `,

      outline: `
        bg-transparent
        text-[var(--primary)]
        border-[var(--primary)]
      `,
    },

    // =================================================
    // ROSE
    // =================================================

    rose: {
      soft: `
        bg-rose-500/10
        text-rose-700
        border-rose-500/20
        dark:text-rose-300
      `,

      solid: `
        bg-rose-600
        text-white
        border-rose-600
      `,

      outline: `
        bg-transparent
        text-rose-600
        border-rose-400
        dark:text-rose-300
        dark:border-rose-400/40
      `,
    },
  };

  // ===================================================
  // SIZE
  // ===================================================

  const sizeStyles: Record<
    Size,
    string
  > = {
    xs: `
      text-[10px]
      px-2
      py-0.5
    `,

    sm: `
      text-xs
      px-2.5
      py-0.5
    `,

    md: `
      text-sm
      px-3
      py-1
    `,
  };

  // ===================================================
  // FINAL STYLE
  // ===================================================

  const style =
    colorStyles[
      finalColor
    ]?.[variant] ??
    colorStyles.gray.soft;

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <span
      className={[
        `
          inline-flex
          items-center
          gap-1
          rounded-full
          border
          font-medium
          transition-all
          duration-200
        `,

        sizeStyles[size],

        style,

        className,
      ].join(" ")}
    >

      {/* =============================================
          ICON
      ============================================= */}

      {icon && (
        <span
          className="
            shrink-0
            opacity-80
          "
        >
          {icon}
        </span>
      )}

      {/* =============================================
          LABEL
      ============================================= */}

      <span className="truncate">
        {finalLabel}
      </span>

    </span>
  );
}