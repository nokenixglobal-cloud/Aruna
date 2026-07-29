//======================================================
// D:\aruna\apps\web\components\ui\buttons\IconAction.tsx
//======================================================

"use client";

import React from "react";
import clsx from "clsx";

/* ======================================================
   ICON BASE
====================================================== */

const IconBase = ({ children }: { children: React.ReactNode }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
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
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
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

// ✅ TAMBAHAN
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
  | "add"
  | "edit"
  | "delete"
  | "save"
  | "menu"
  | "view"
  | "complete"
  | "custom";

type IconActionStyle = "ghost" | "overlay" | "solid";
type IconActionSize = "sm" | "md" | "lg";

interface IconActionProps {
  variant?: IconActionVariant;
  style?: IconActionStyle;
  size?: IconActionSize;
  onClick?: () => void;
  icon?: React.ReactNode;
  title?: string;
  className?: string;
}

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
}: IconActionProps) {
  const iconMap: Record<IconActionVariant, React.ReactNode> = {
    close: <CloseIcon />,
    back: <BackIcon />,
    next: <NextIcon />,
    add: <AddIcon />,
    edit: <EditIcon />,
    delete: <DeleteIcon />,
    save: <SaveIcon />,
    menu: <MenuIcon />,
    view: <EyeIcon />,
    complete: <SparklesIcon />,
    custom: icon,
  };

  const titleMap: Record<IconActionVariant, string> = {
    close: "Tutup",
    back: "Kembali",
    next: "Lanjut",
    add: "Tambah",
    edit: "Edit",
    delete: "Hapus",
    save: "Simpan",
    menu: "Menu",
    view: "Detail",
    complete: "Lengkapi Data",
    custom: title || "Aksi",
  };

  const sizeClass = {
    sm: "w-8 h-8",
    md: "w-9 h-9",
    lg: "w-10 h-10",
  }[size];

  const styleClass = {
    ghost:
      "bg-transparent text-gray-500 hover:bg-white hover:text-gray-900 dark:hover:bg-slate-900",
    overlay:
      "bg-white/25 backdrop-blur-sm text-gray-700 hover:bg-white/50 dark:bg-slate-900/30 dark:hover:bg-slate-900/60",
    solid:
      "bg-white text-gray-900 shadow hover:bg-gray-100 dark:bg-slate-900 dark:text-white",
  }[style];

  return (
    <button
      type="button"
      aria-label={titleMap[variant]}
      title={titleMap[variant]}
      onClick={onClick}
      className={clsx(
        "group inline-flex items-center justify-center rounded-full",
        sizeClass,
        styleClass,
        "transition-all duration-200",
        "active:scale-95",
        "focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary-soft)]",
        className
      )}
    >
      <span className="transition-transform duration-200 group-hover:scale-105">
        {iconMap[variant]}
      </span>
    </button>
  );
}
