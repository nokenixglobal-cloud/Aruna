//==============================================
// apps\web\components\ui\buttons\IconAction.tsx
//==============================================

"use client";

import React from "react";
import clsx from "clsx";

/* ======================================================
   ICON BASE
====================================================== */

const IconBase = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

/* ======================================================
   ICONS
====================================================== */

const CloseIcon = () => (
  <IconBase>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </IconBase>
);

const BackIcon = () => (
  <IconBase>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </IconBase>
);

const NextIcon = () => (
  <IconBase>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </IconBase>
);

const ChevronUpIcon = () => (
  <IconBase>
    <polyline points="6 15 12 9 18 15" />
  </IconBase>
);

const ChevronDownIcon = () => (
  <IconBase>
    <polyline points="6 9 12 15 18 9" />
  </IconBase>
);

const ChevronRightIcon = () => (
  <IconBase>
    <polyline points="9 6 15 12 9 18" />
  </IconBase>
);

const ArrowUpIcon = () => (
  <IconBase>
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </IconBase>
);

const ArrowDownIcon = () => (
  <IconBase>
    <line x1="12" y1="5" x2="12" y2="19" />
    <polyline points="5 12 12 19 19 12" />
  </IconBase>
);

const AddIcon = () => (
  <IconBase>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </IconBase>
);

const EditIcon = () => (
  <IconBase>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </IconBase>
);

const DeleteIcon = () => (
  <IconBase>
    <path d="M5 7h14" />
    <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" />
    <path d="M7.5 7l.8 12h7.4l.8-12" />
  </IconBase>
);

const SaveIcon = () => (
  <IconBase>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" />
    <polyline points="17 21 17 13 7 13 7 21" />
  </IconBase>
);

const MenuIcon = () => (
  <IconBase>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </IconBase>
);

const EyeIcon = () => (
  <IconBase>
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
    <circle cx="12" cy="12" r="3" />
  </IconBase>
);

const SparklesIcon = () => (
  <IconBase>
    <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
  </IconBase>
);

/* ======================================================
   TYPES
====================================================== */

type IconActionVariant =
  | "close"
  | "back"
  | "next"
  | "chevron-up"
  | "chevron-down"
  | "chevron-right"
  | "arrow-up"
  | "arrow-down"
  | "add"
  | "edit"
  | "delete"
  | "save"
  | "menu"
  | "view"
  | "complete"
  | "custom";

type IconActionStyle =
  | "ghost"
  | "overlay"
  | "solid";

type IconActionSize =
  | "sm"
  | "md"
  | "lg";

interface IconActionProps {
  variant?: IconActionVariant;
  style?: IconActionStyle;
  size?: IconActionSize;
  onClick?: (
    event: React.MouseEvent<HTMLButtonElement>,
  ) => void;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
  disabled?: boolean;
  "aria-expanded"?: boolean;

  /**
   * true  = render sebagai button interaktif
   * false = render sebagai visual/icon saja
   *
   * Default true agar penggunaan lama tetap kompatibel.
   */
  interactive?: boolean;
}

/* ======================================================
   ICON MAP
====================================================== */

const ICON_MAP: Record<
  Exclude<IconActionVariant, "custom">,
  React.ReactNode
> = {
  close: <CloseIcon />,
  back: <BackIcon />,
  next: <NextIcon />,
  "chevron-up": <ChevronUpIcon />,
  "chevron-down": <ChevronDownIcon />,
  "chevron-right": <ChevronRightIcon />,
  "arrow-up": <ArrowUpIcon />,
  "arrow-down": <ArrowDownIcon />,
  add: <AddIcon />,
  edit: <EditIcon />,
  delete: <DeleteIcon />,
  save: <SaveIcon />,
  menu: <MenuIcon />,
  view: <EyeIcon />,
  complete: <SparklesIcon />,
};

/* ======================================================
   TITLE MAP
====================================================== */

const TITLE_MAP: Record<
  Exclude<IconActionVariant, "custom">,
  string
> = {
  close: "Tutup",
  back: "Kembali",
  next: "Lanjut",
  "chevron-up": "Scroll ke atas",
  "chevron-down": "Scroll ke bawah",
  "chevron-right": "Buka kategori",
  "arrow-up": "Ke atas",
  "arrow-down": "Ke bawah",
  add: "Tambah",
  edit: "Edit",
  delete: "Hapus",
  save: "Simpan",
  menu: "Menu",
  view: "Detail",
  complete: "Lengkapi Data",
};

/* ======================================================
   COMPONENT
====================================================== */

export default function IconAction({
  variant = "close",
  style = "ghost",
  size = "md",
  onClick,
  icon,
  title,
  className,
  disabled = false,
  "aria-expanded": ariaExpanded,
  interactive = true,
}: IconActionProps) {
  /* ====================================================
     ICON
  ==================================================== */

  const renderedIcon =
    variant === "custom"
      ? icon
      : ICON_MAP[variant];

  /* ====================================================
     TITLE
  ==================================================== */

  const resolvedTitle =
    title ||
    (
      variant === "custom"
        ? "Aksi"
        : TITLE_MAP[variant]
    );

  /* ====================================================
     SIZE
  ==================================================== */

  const sizeClass = {
    sm: "h-8 w-8",
    md: "h-9 w-9",
    lg: "h-10 w-10",
  }[size];

  /* ====================================================
     STYLE
  ==================================================== */

  const styleClass = {
    ghost: `
      bg-transparent
      text-[var(--text-soft)]

      hover:bg-[var(--brand-primary-soft)]
      hover:text-[var(--brand-primary)]

      dark:bg-transparent
    `,

    overlay: `
      border
      border-white/20
      bg-white/30
      text-[var(--fg)]

      backdrop-blur-md

      hover:border-[var(--brand-primary)]
      hover:bg-[var(--brand-primary-soft)]
      hover:text-[var(--brand-primary)]

      dark:border-white/10
      dark:bg-white/[0.06]
    `,

    solid: `
      border
      border-[var(--border)]

      bg-[var(--card)]
      text-[var(--fg)]

      shadow-sm

      hover:border-[var(--brand-primary)]
      hover:bg-[var(--brand-primary-soft)]
      hover:text-[var(--brand-primary)]

      dark:bg-[var(--card)]
    `,
  }[style];

  /* ====================================================
     DELETE STYLE
  ==================================================== */

  const deleteClass =
    variant === "delete"
      ? `
          text-[var(--danger)]

          hover:bg-[var(--danger)]/10
          hover:text-[var(--danger)]

          focus-visible:ring-[var(--danger)]

          dark:hover:bg-[var(--danger)]/15
        `
      : "";

  /* ====================================================
     DISABLED STATE
  ==================================================== */

  const disabledClass =
    disabled
      ? `
          pointer-events-none
          cursor-not-allowed
          opacity-30
          saturate-50
        `
      : "";

  /* ====================================================
     CLASS NAME
  ==================================================== */

  const combinedClassName = clsx(
    /* Base */

    "group",
    "inline-flex",
    "items-center",
    "justify-center",
    "shrink-0",
    "rounded-full",

    /* Size */

    sizeClass,

    /* Theme */

    styleClass,

    /* Delete */

    deleteClass,

    /* Disabled */

    disabledClass,

    /* Transition */

    "transition-all",
    "duration-200",
    "ease-out",

    /* Interaction */

    interactive &&
      !disabled && [
        "hover:scale-105",
        "active:scale-95",
        "focus:outline-none",
        "focus-visible:ring-2",
        "focus-visible:ring-offset-2",
        "focus-visible:ring-offset-[var(--bg)]",
      ],

    /* Custom */

    className,
  );

  /* ====================================================
     ICON CONTENT
  ==================================================== */

  const content = (
    <span
      className="
        inline-flex
        items-center
        justify-center
        transition-transform
        duration-200
        ease-out
        group-hover:scale-105
      "
      aria-hidden={!interactive}
    >
      {renderedIcon}
    </span>
  );

  /* ====================================================
     VISUAL / NON-INTERACTIVE
  ==================================================== */

  if (!interactive) {
    return (
      <span
        className={combinedClassName}
        aria-hidden="true"
      >
        {content}
      </span>
    );
  }

  /* ====================================================
     INTERACTIVE BUTTON
  ==================================================== */

  return (
    <button
      type="button"
      aria-label={resolvedTitle}
      aria-expanded={ariaExpanded}
      title={resolvedTitle}
      onClick={onClick}
      disabled={disabled}
      className={combinedClassName}
    >
      {content}
    </button>
  );
}

