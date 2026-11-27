//================================================
// apps/web/components/ui/common/RowActionMenu.tsx
//================================================

"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import {
  MoreVertical,
  Eye,
  Pencil,
  Layers,
  Power,
  Trash2,
} from "lucide-react";

/* =====================================================
   TYPES
===================================================== */

type ActionItem = {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
};

type Props = {
  /**
   * MODE BARU
   * Custom action list.
   */
  actions?: ActionItem[];

  /**
   * MODE LAMA
   * Tetap dipertahankan untuk compatibility
   * dengan halaman produk yang sudah ada.
   */
  isActive?: boolean;
  showVariant?: boolean;
  onPreview?: () => void;
  onEdit?: () => void;
  onVariant?: () => void;
  onToggle?: () => void;
  onDelete?: () => void;
};

/* =====================================================
   COMPONENT
===================================================== */

export default function RowActionMenu({
  actions,

  isActive,
  showVariant = true,
  onPreview,
  onEdit,
  onVariant,
  onToggle,
  onDelete,
}: Props) {
  /* ===================================================
     REFS
  =================================================== */

  const btnRef =
    useRef<HTMLButtonElement>(null);

  const menuRef =
    useRef<HTMLDivElement>(null);

  /* ===================================================
     STATE
  =================================================== */

  const [open, setOpen] =
    useState(false);

  const [pos, setPos] =
    useState({
      top: 0,
      left: 0,
    });

  /* ===================================================
     CONSTANTS
  =================================================== */

  const MENU_WIDTH = 220;
  const GAP = 8;

  /* ===================================================
     POSITION
  =================================================== */

  useEffect(() => {
    if (
      !open ||
      !btnRef.current
    ) {
      return;
    }

    const updatePosition = () => {
      if (!btnRef.current) {
        return;
      }

      const rect =
        btnRef.current.getBoundingClientRect();

      const openLeft =
        rect.right +
          MENU_WIDTH +
          GAP >
        window.innerWidth;

      const left =
        openLeft
          ? rect.left -
            MENU_WIDTH -
            GAP
          : rect.right + GAP;

      setPos({
        top:
          rect.top +
          window.scrollY,

        left:
          left +
          window.scrollX,
      });
    };

    updatePosition();

    window.addEventListener(
      "resize",
      updatePosition,
    );

    window.addEventListener(
      "scroll",
      updatePosition,
      true,
    );

    return () => {
      window.removeEventListener(
        "resize",
        updatePosition,
      );

      window.removeEventListener(
        "scroll",
        updatePosition,
        true,
      );
    };
  }, [open]);

  /* ===================================================
     CLICK OUTSIDE
  =================================================== */

  useEffect(() => {
    if (!open) {
      return;
    }

    const handler = (
      event: MouseEvent,
    ) => {
      const target =
        event.target as Node;

      const clickedMenu =
        menuRef.current?.contains(
          target,
        );

      const clickedButton =
        btnRef.current?.contains(
          target,
        );

      if (
        !clickedMenu &&
        !clickedButton
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handler,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handler,
      );
    };
  }, [open]);

  /* ===================================================
     CLOSE + ACTION
  =================================================== */

  const closeAnd = (
    fn?: () => void,
  ) => {
    setOpen(false);
    fn?.();
  };

  /* ===================================================
     RENDER
  =================================================== */

  return (
    <>
      {/* =================================================
          TRIGGER
      ================================================= */}

      <button
        ref={btnRef}
        type="button"
        aria-label="Menu tindakan"
        aria-expanded={open}
        onClick={() =>
          setOpen(
            (current) =>
              !current,
          )
        }
        className="
          flex
          h-9
          w-9
          items-center
          justify-center
          rounded-xl
          border-0
          outline-none
          text-[var(--text-soft)]
          transition-all
          duration-200
          hover:bg-[var(--brand-primary-soft)]
          hover:text-[var(--brand-primary)]
          focus:border-0
          focus:outline-none
          focus:ring-0
          active:scale-95
        "
      >
        <MoreVertical
          size={16}
        />
      </button>

      {/* =================================================
          PORTAL MENU
      ================================================= */}

      {open &&
        typeof window !==
          "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position:
                "absolute",

              top: pos.top,

              left: pos.left,

              zIndex: 99999,

              width:
                MENU_WIDTH,
            }}
            className="
              overflow-hidden
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--card)]
              text-[var(--fg)]
              shadow-2xl
              backdrop-blur-xl
            "
          >

            {/* =================================================
                CUSTOM ACTIONS
            ================================================= */}

            {actions ? (
              <div className="p-1.5">

                {actions.map(
                  (
                    action,
                    index,
                  ) => (
                    <MenuItem
                      key={`${action.label}-${index}`}
                      icon={
                        action.icon ??
                        (action.danger ? (
                          <Trash2 size={16} />
                        ) : undefined)
                      }
                      label={
                        action.label
                      }
                      danger={
                        action.danger
                      }
                      onClick={() =>
                        closeAnd(
                          action.onClick,
                        )
                      }
                    />
                  ),
                )}

              </div>
            ) : (

              /* =================================================
                 LEGACY PRODUCT ACTIONS
              ================================================= */

              <div className="p-1.5">

                <MenuItem
                  icon={
                    <Eye size={16} />
                  }
                  label="Preview"
                  onClick={() =>
                    closeAnd(
                      onPreview,
                    )
                  }
                />

                <MenuItem
                  icon={
                    <Pencil
                      size={16}
                    />
                  }
                  label="Edit Product"
                  onClick={() =>
                    closeAnd(
                      onEdit,
                    )
                  }
                />

                {showVariant && (
                  <MenuItem
                    icon={
                      <Layers size={16} />
                    }
                    label="Variant"
                    onClick={() =>
                      closeAnd(onVariant)
                    }
                  />
                )}

                <Divider />

                <MenuItem
                  icon={
                    <Power
                      size={16}
                    />
                  }
                  label={
                    isActive
                      ? "Nonaktifkan"
                      : "Aktifkan"
                  }
                  onClick={() =>
                    closeAnd(
                      onToggle,
                    )
                  }
                />

                <MenuItem
                  icon={
                    <Trash2
                      size={16}
                    />
                  }
                  label="Hapus"
                  danger
                  onClick={() =>
                    closeAnd(
                      onDelete,
                    )
                  }
                />

              </div>
            )}

          </div>,

          document.body,
        )}
    </>
  );
}

/* =====================================================
   MENU ITEM
===================================================== */

function MenuItem({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon?: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        group
        flex
        w-full
        items-center
        gap-3
        rounded-xl
        px-3
        py-2.5
        text-left
        text-sm
        transition-all
        duration-150
        focus:outline-none

        ${
          danger
            ? `
              text-[var(--danger)]
              hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]
            `
            : `
              text-[var(--fg)]
              hover:bg-[var(--brand-primary-soft)]
              hover:text-[var(--brand-primary)]
            `
        }
      `}
    >
      <span
        className={`
          flex
          h-7
          w-7
          shrink-0
          items-center
          justify-center
          rounded-lg
          transition-colors

          ${
            danger
              ? `
                bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]
                text-[var(--danger)]
              `
              : `
                bg-[var(--brand-primary-soft)]
                text-[var(--brand-primary)]
              `
          }
        `}
      >
        {icon}
      </span>

      <span className="min-w-0 flex-1 truncate">
        {label}
      </span>
    </button>
  );
}

/* =====================================================
   DIVIDER
===================================================== */

function Divider() {
  return (
    <div
      className="
        my-1.5
        h-px
        bg-[var(--border-soft)]
      "
    />
  );
}