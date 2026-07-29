//=========================================================
// D:\aruna\apps\web\components\ui\common\RowActionMenu.tsx
//=========================================================

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MoreVertical,
  Eye,
  Pencil,
  Layers,
  Power,
  Trash2,
} from "lucide-react";

/* ================= TYPES ================= */

type ActionItem = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
};

type Props = {
  /** MODE BARU (optional) */
  actions?: ActionItem[];

  /** MODE LAMA (produk) — tetap jalan */
  isActive?: boolean;
  onPreview?: () => void;
  onEdit?: () => void;
  onVariant?: () => void;
  onToggle?: () => void;
  onDelete?: () => void;
};

export default function RowActionMenu({
  actions,
  isActive,
  onPreview,
  onEdit,
  onVariant,
  onToggle,
  onDelete,
}: Props) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  /* ================= POSITION ================= */
  useEffect(() => {
    if (!open || !btnRef.current) return;

    const rect = btnRef.current.getBoundingClientRect();
    const menuWidth = 220;
    const gap = 8;

    const left =
      rect.right + menuWidth + gap > window.innerWidth
        ? rect.left - menuWidth - gap
        : rect.right + gap;

    setPos({
      top: rect.top + window.scrollY,
      left: left + window.scrollX,
    });
  }, [open]);

  /* ================= CLICK OUTSIDE ================= */
  useEffect(() => {
    if (!open) return;

    const handler = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        !btnRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const closeAnd = (fn?: () => void) => {
    setOpen(false);
    fn?.();
  };

  return (
    <>
      <button
        ref={btnRef}
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10"
      >
        <MoreVertical size={16} />
      </button>

      {open &&
        typeof window !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "absolute",
              top: pos.top,
              left: pos.left,
              zIndex: 99999,
            }}
            className="min-w-[220px] rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden"
          >
            {/* ================= MODE BARU (CUSTOM ACTIONS) ================= */}
            {actions ? (
              <>
                {actions.map((a, i) => (
                  <MenuItem
                    key={i}
                    icon={a.icon}
                    label={a.label}
                    danger={a.danger}
                    onClick={() => closeAnd(a.onClick)}
                  />
                ))}
              </>
            ) : (
              /* ================= MODE LAMA (PRODUK) ================= */
              <>
                <MenuItem icon={<Eye size={16} />} label="Preview" onClick={() => closeAnd(onPreview)} />
                <MenuItem icon={<Pencil size={16} />} label="Edit Product" onClick={() => closeAnd(onEdit)} />
                <MenuItem icon={<Layers size={16} />} label="Variant" onClick={() => closeAnd(onVariant)} />

                <Divider />

                <MenuItem
                  icon={<Power size={16} />}
                  label={isActive ? "Nonaktifkan" : "Aktifkan"}
                  onClick={() => closeAnd(onToggle)}
                />
                <MenuItem icon={<Trash2 size={16} />} label="Hapus" danger onClick={() => closeAnd(onDelete)} />
              </>
            )}
          </div>,
          document.body
        )}
    </>
  );
}

/* ===================================================== */

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon?: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left ${
        danger
          ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
          : "hover:bg-gray-100 dark:hover:bg-white/10"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function Divider() {
  return <div className="my-1 h-px bg-black/10 dark:bg-white/10" />;
}
