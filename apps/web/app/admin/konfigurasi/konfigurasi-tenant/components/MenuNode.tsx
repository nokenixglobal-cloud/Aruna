//===========================================================================
// apps\web\app\admin\konfigurasi\konfigurasi-tenant\components\MenuNode.tsx
//===========================================================================

"use client";

import { useState } from "react";

import {
  Folder,
  Plus,
  Trash2,
} from "lucide-react";

import { getIcon } from "@/constants/icons";

import IconAction from "@/components/ui/buttons/IconAction";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import AddMenuForm from "./AddMenuForm";
import MenuChildren from "./MenuChildren";

import type {
  MenuNodeProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function MenuNode({
  menu,
  menus,
}: MenuNodeProps) {
  /* =====================================================
     STATE
  ===================================================== */

  const [adding, setAdding] = useState(false);

  /* =====================================================
     CHILDREN
  ===================================================== */

  const children = menus.getChildren(
    menu.id,
  );

  const nodeKey = menu.id;

  const isOpen = Boolean(
    menus.openNode[nodeKey],
  );

  const MenuIcon = getIcon(
    menu.icon,
  );

  /* =====================================================
     RETURN
  ===================================================== */

  return (
    <div className="space-y-2">
      {/* ======================================
          MENU ROW
      ====================================== */}

      <div
        className="
          group
          flex
          min-h-10
          items-center
          gap-2
          rounded-2xl
          border
          border-transparent
          px-2
          py-1
          transition-all
          duration-200
          hover:border-[var(--border-soft)]
          hover:bg-[var(--surface-soft)]
        "
      >
        {/* CHEVRON */}

        {children.length > 0 ? (
          <IconAction
            variant={
              isOpen
                ? "chevron-down"
                : "chevron-right"
            }
            size="sm"
            title={
              isOpen
                ? "Tutup menu"
                : "Buka menu"
            }
            onClick={() =>
              menus.setOpenNode(
                (current) => ({
                  ...current,
                  [nodeKey]:
                    !current[nodeKey],
                }),
              )
            }
          />
        ) : (
          <span
            className="
              inline-flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
            "
          >
            <span
              className="
                h-1.5
                w-1.5
                rounded-full
                bg-[var(--border-soft)]
              "
            />
          </span>
        )}

        {/* ROW ACTION */}

        <div className="shrink-0">
          <RowActionMenu
            actions={[
              {
                label:
                  "Tambah Child Menu",
                icon: (
                  <Plus size={16} />
                ),
                onClick: () =>
                  setAdding(true),
              },
              {
                label: "Hapus",
                icon: (
                  <Trash2 size={16} />
                ),
                danger: true,
                onClick: () =>
                  menus.requestDelete(
                    menu.id,
                  ),
              },
            ]}
          />
        </div>

        {/* MENU INFO */}

        <div
          className="
            flex
            min-w-0
            flex-1
            items-center
            gap-3
          "
        >
          {/* ORDER */}

          <span
            className="
              w-8
              shrink-0
              text-right
              font-mono
              text-[10px]
              font-semibold
              text-[var(--text-soft)]
            "
          >
            {menu.order_number}.
          </span>

          {/* ICON */}

          <span
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              transition-all
              duration-200
              group-hover:border-[var(--primary)]/30
              group-hover:bg-[var(--brand-primary-soft)]
            "
          >
            {MenuIcon ? (
              <MenuIcon
                size={15}
                className="
                  text-[var(--primary)]
                "
              />
            ) : (
              <Folder
                size={15}
                className="
                  text-[var(--primary)]
                "
              />
            )}
          </span>

          {/* LABEL */}

          <div
            className="
              w-72
              shrink-0
              truncate
              text-sm
              font-semibold
              text-[var(--fg)]
            "
            title={menu.label}
          >
            {menu.label}
          </div>

          {/* KEY */}

          <div
            className="
              min-w-0
              truncate
              rounded-lg
              bg-[var(--surface-soft)]
              px-2
              py-1
              font-mono
              text-[10px]
              text-[var(--text-soft)]
            "
            title={menu.key}
          >
            {menu.key}
          </div>

          {/* CHILD COUNT */}

          <div
            className="
              ml-auto
              flex
              shrink-0
              items-center
              gap-1.5
              text-[10px]
              font-medium
              text-[var(--text-soft)]
            "
          >
            <span
              className="
                flex
                h-5
                min-w-5
                items-center
                justify-center
                rounded-full
                bg-[var(--brand-primary-soft)]
                px-1.5
                font-semibold
                text-[var(--primary)]
              "
            >
              {children.length}
            </span>

            <span>
              child
              {children.length === 1
                ? ""
                : "ren"}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================
          ADD CHILD MENU
      ====================================== */}

      {adding && (
        <div
          className="
            ml-10
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-2
          "
        >
          <AddMenuForm
            parentId={menu.id}
            menus={menus}
            onClose={() =>
              setAdding(false)
            }
          />
        </div>
      )}

      {/* ======================================
          CHILDREN
      ====================================== */}

      {isOpen && (
        <div
          className="
            ml-5
            border-l-2
            border-[var(--primary)]/15
            pl-3
          "
        >
          <MenuChildren
            parentId={menu.id}
            menus={menus}
          />
        </div>
      )}
    </div>
  );
}