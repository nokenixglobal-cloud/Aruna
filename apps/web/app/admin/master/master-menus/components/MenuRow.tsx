//======================================================
// apps\web\app\admin\master\master-menus\components\MenuRow.tsx
//======================================================

"use client";

import {
  Pencil,
  Power,
  Trash2,
  Plus,
  Route,
  Boxes,
  KeyRound,
  Image,
  ChevronRight,
} from "lucide-react";

import { useState } from "react";
import clsx from "clsx";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import MenuForm from "./MenuForm";
import type {
  MenuRowProps,
  MenuFormData,
  MasterLevelType,
} from "../types/master-menu.types";

/* =====================================================
   COMPONENT
===================================================== */

interface Props extends MenuRowProps {
  showForm: boolean;
  form: MenuFormData;
  level: MasterLevelType;
  loading?: boolean;
  isChild?: boolean;
  formMenuId: string | null;  
  onChange: <
    K extends keyof MenuFormData
  >(
    field: K,
    value: MenuFormData[K],
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
}
export default function MenuRow({
  menu,
  children = [],
  isChild = false, 
  formMenuId,  
  onEdit,
  onAddChild,
  onDelete,
  onToggle,
  showForm,
  form,
  level,
  loading = false,
  onChange,
  onSubmit,
  onCancel,
}: Props) {
  const [open, setOpen] = useState(false);
  
  return (
    <div
      className={clsx(
        "border-b",
        "border-[var(--border-soft)]",
        "last:border-b-0",
        "px-5",
        "py-2",
        "transition-colors",
        "hover:bg-[var(--brand-primary-soft)]/30",
      )}
    >

      {/* ==========================================
          ROW
      ========================================== */}

      <div
        className="
          flex
          w-full
          items-center
          gap-3
        "
      >

          {/* TREE INDICATOR */}

          {!isChild && children.length > 0 && (
            <button
              type="button"
              onClick={() => setOpen(prev => !prev)}
              className="
                shrink-0
                text-slate-400
                hover:text-slate-600
                transition-transform
              "
            >
              <ChevronRight
                size={16}
                className={clsx(
                  "transition-transform",
                  open && "rotate-90",
                )}
              />
            </button>
          )}

          {!isChild && children.length === 0 && (
            <span className="w-4 shrink-0" />
          )}

          {/* ACTION */}

          <div
            className="shrink-0"
          >
            <RowActionMenu
            actions={[
              {
                label: "Tambah Menu",
                icon: <Plus size={16}/>,
                onClick:
                  () =>
                    onAddChild(
                      menu,
                    ),
              },

              {
                label: "Edit",
                icon: <Pencil size={16}/>,
                onClick:
                  () =>
                    onEdit(
                      menu,
                    ),
              },

              {
                label:
                  menu.is_active
                    ? "Nonaktifkan"
                    : "Aktifkan",
                icon: <Power size={16}/>,
                onClick:
                  () =>
                    onToggle(
                      menu.id,
                      !menu.is_active,
                    ),
              },

              {
                label: "Hapus",
                danger: true,
                icon: <Trash2 size={16}/>,
                onClick:
                  () =>
                    onDelete(
                      menu.id,
                    ),
              },
            ]}
          />
        </div>

        {/* STATUS */}

        <span
          className={clsx(
            "h-2.5",
            "w-2.5",
            "shrink-0",
            "rounded-full",
            menu.is_active
              ? "bg-emerald-500"
              : "bg-slate-300 dark:bg-slate-600",
          )}
        />

        {/* ==========================================
            ORDER NUMBER
        ========================================== */}

        <div
          className="
            w-5
            shrink-0
            flex
            items-center
            justify-center
          "
        >
          <span
            className="
              text-xs
              font-semibold
              text-slate-500
            "
          >
            {menu.order_number}
          </span>
        </div>

        {/* ==========================================
            MENU
        ========================================== */}

        <div
          className="
            flex-1
            min-w-0
            flex
            flex-col
          "
        >
          <div
            className="
              truncate
              font-semibold
              leading-none
            "
          >
            {menu.label}
          </div>

          <div
            className="
              mt-2
              truncate
              text-xs
              text-[var(--text-soft)]
            "
          >
            {menu.key}
          </div>
        </div>

        {/* ==========================================
            ROUTE
        ========================================== */}

        <div
          className="
            flex-[1.6]
            min-w-0
            flex
            items-center
            gap-2
          "
        >

          <Route
            size={15}
            className="
              shrink-0
              text-sky-500
            "
          />

          <span
            className="
              shrink-0
              text-xs
              font-semibold
              opacity-70
            "
          >
            Route :
          </span>

          <span
            className="
              min-w-0
              truncate
              font-mono
              text-sm
            "
          >
            {menu.route || "-"}
          </span>
        </div>

        {/* ==========================================
            MODULE
        ========================================== */}
        <div
          className="
            flex-1
            min-w-0
            flex
            items-center
            gap-2
          "
        >

          <Boxes
            size={15}
            className="
              shrink-0
              text-emerald-500
            "
          />

          <span
            className="
              shrink-0
              text-xs
              font-semibold
              opacity-70
            "
          >
            Modul :
          </span>

          <span
            className="
              min-w-0
              truncate
              text-sm
            "
          >
            {menu.module || "-"}
          </span>
        </div>

        {/* ==========================================
            PERMISSION
        ========================================== */}

        <div
          className="
            flex-[1.5]
            min-w-0
            flex
            items-center
            gap-2
          "
        >

          <KeyRound
            size={15}
            className="
              shrink-0
              text-orange-500
            "
          />

          <span
            className="
              shrink-0
              text-xs
              font-semibold
              opacity-70
            "
          >
            Permission :
          </span>

          <span
            className="
              min-w-0
              truncate
              text-sm
            "
          >
            {menu.permission_key || "-"}
          </span>
        </div>

        {/* ==========================================
            ICON
        ========================================== */}

        <div
          className="
            flex-[0.8]
            min-w-0
            flex
            items-center
            gap-2
          "
        >

          <Image
            size={15}
            className="
              shrink-0
              text-violet-500
            "
          />

          <span
            className="
              shrink-0
              text-xs
              font-semibold
              opacity-70
            "
          >
            Icon :
          </span>

          <span
            className="
              min-w-0
              truncate
              text-sm
            "
          >
            {menu.icon || "-"}
          </span>
        </div>
      </div>

      {/* ==========================================
          CHILD FORM
      ========================================== */}

      {showForm && (
        <div
          className="
            ml-10
            pt-4
          "
        >
          <MenuForm
            level={level}
            parentMenu={menu}
            form={form}
            loading={loading}
            onChange={onChange}
            onSubmit={onSubmit}
            onCancel={onCancel}
          />
        </div>
      )}

            {/* ==========================================
                CHILDREN
            ========================================== */}
            {open && children.length > 0 && (
              <div
                className="
                  ml-10
                  mt-3
                  border-l-2
                  border-blue-500/10
                  pl-4
                "
              >
                {children.map(
                  (child) => (
                    <div
                      key={child.id}
                      className="
                        relative
                        pl-5
                      "
                    >

                {/* ======================================
                    CHILD INDICATOR
                ====================================== */}

                <div
                  className="
                    absolute
                    left-0
                    top-5
                    flex
                    items-center
                    text-slate-400
                  "
                >
                  <ChevronRight size={16}/>
                </div>

                <MenuRow
                  menu={child}
                  children={[]}
                  isChild
                  onEdit={onEdit}
                  onAddChild={onAddChild}
                  onDelete={onDelete}
                  onToggle={onToggle}
                  showForm={
                    formMenuId === child.id
                  }
                  form={form}
                  level={level}
                  loading={loading}
                  formMenuId={formMenuId}
                  onChange={onChange}
                  onSubmit={onSubmit}
                  onCancel={onCancel}
                />
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}