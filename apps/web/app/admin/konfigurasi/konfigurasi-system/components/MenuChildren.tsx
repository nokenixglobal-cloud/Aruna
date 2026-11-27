//======================================================
// apps\web\app\admin\konfigurasi\konfigurasi-system\components\MenuChildren.tsx
//======================================================

"use client";

import MenuNode from "./MenuNode";

import type {
  MenuChildrenProps,
} from "../types/menu.types";

/* =====================================================
   COMPONENT
===================================================== */

export default function MenuChildren({
  parentId,
  menus,
  onRequestAdd,
  onRequestDelete,
}: MenuChildrenProps) {

  const children =
    menus.getChildren(
      parentId,
    );

  if (
    children.length === 0
  ) {
    return null;
  }

  return (
    <div
      className="
        relative
        ml-2
        mt-2
        space-y-2
        border-l
        border-[var(--border-soft)]
        pl-3
      "
    >

      {/* Theme accent */}

      <div
        className="
          pointer-events-none
          absolute
          -left-px
          top-0
          h-8
          w-px
          opacity-70
        "
        style={{
          background: `
            linear-gradient(
              to bottom,
              var(--primary),
              transparent
            )
          `,
        }}
      />

      {children.map(
        (menu) => (

          <MenuNode
            key={
              menu.id
            }
            menu={
              menu
            }
            menus={
              menus
            }
            onRequestAdd={onRequestAdd}
            onRequestDelete={onRequestDelete}
          />

        ),
      )}

    </div>
  );
}
