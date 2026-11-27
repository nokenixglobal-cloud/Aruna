//======================================================
// apps\web\app\admin\master\master-menus\components\LevelCard.tsx
//======================================================

"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FolderTree,
  Plus,
  Trash2,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import RowActionMenu from "@/components/ui/common/RowActionMenu";
import MenuForm from "./MenuForm";
import MenuRow from "./MenuRow";

import type {
  LevelCardProps,
  MenuFormData,
  MasterMenuType,
} from "../types/master-menu.types";

/* =====================================================
   EXTEND PROPS
===================================================== */

interface Props
  extends LevelCardProps {
  openForm: boolean;
  formMenuId: string | null;
  parentMenu: MasterMenuType | null;
  form: MenuFormData;
  loading?: boolean;
  onChange: <
    K extends keyof MenuFormData
  >(
    field: K,
    value: MenuFormData[K],
  ) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onCreate: () => void;
  onDeleteLevel: () => void;
  onAddChild: (
    menu: MasterMenuType,
  ) => void;

  onEdit: (
    menu: MasterMenuType,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  onToggle: (
    id: string,
    active: boolean,
  ) => void;

}

/* =====================================================
   COMPONENT
===================================================== */

export default function LevelCard({
  level,
  menus,
  form,
  loading = false,
  openForm,
  formMenuId,  
  parentMenu,
  onChange,
  onSubmit,
  onCancel,
  onCreate,
  onDeleteLevel,
  onEdit,
  onAddChild,
  onDelete,
  onToggle,
}: Props) {

  /* =====================================================
     EXPAND
  ===================================================== */

  const [
    open,
    setOpen,
  ] = useState(false);

  /* =====================================================
     SORT
  ===================================================== */

  const levelMenus =
    useMemo(
      () =>
        menus
          .filter(
            (menu) =>
              menu.level === level.level &&
              menu.parent_id === null,
          )
          .sort(
            (a, b) =>
              a.order_number -
              b.order_number,
          ),
      [
        menus,
        level.level,
      ],
    );

  /* =====================================================
     IS LEVEL FORM
  ===================================================== */

  const isLevelFormOpen =
    openForm &&
    !parentMenu &&
    !formMenuId;

  /* =====================================================
     IS CHILD FORM
  ===================================================== */

  const isChildFormOpen =
    openForm &&
    Boolean(parentMenu);

  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <GlassCard className="space-y-4">
      {/* ==========================================
          HEADER
      ========================================== */}

      <div
        className="
          flex
          items-center
          justify-between
          p-2
        "
      >

        <div
          className="
            flex
            items-center
            gap-3
            flex-1
          "
        >

          <div
            onClick={() =>
              setOpen(!open)
            }
            className="cursor-pointer"
          >

            {open
              ? (
                <ChevronDown
                  size={18}
                />
              )
              : (
                <ChevronRight
                  size={18}
                />
              )}

          </div>

          <RowActionMenu
            actions={[
              {
                label: "Hapus Level",
                danger: true,
                icon: <Trash2 size={16}/>,
                onClick: onDeleteLevel,
              },
            ]}
          />

          <div
            className="
              h-11
              w-11
              rounded-xl
              bg-blue-500/10
              flex
              items-center
              justify-center
            "
          >

            <FolderTree
              className="
                h-5
                w-5
                text-blue-600
              "
            />
          </div>

          <div>

            <h3
              className="
                font-semibold
                text-lg
              "
            >
              {level.name}
            </h3>

            <p
              className="
                text-xs
                text-gray-500
              "
            >

              Level
              {" "}
              {level.level}
              {level.description && (
                <>
                  {" • "}
                  {level.description}
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* ==========================================
          CONTENT
      ========================================== */}

      {open && (

        <div
          className="
            border-t
            px-5
            pb-5
            pt-5
            space-y-3
          "
        >

          {/* ==============================
              EMPTY
          ============================== */}

          {levelMenus.length === 0 && (

            <div
              className="
                py-10
                text-center
                text-sm
                text-gray-500
              "
            >
              Belum ada menu
              pada level ini.
            </div>
          )}

          {/* ==============================
              LIST
          ============================== */}

          <div
            className="
              w-full
              space-y-3
              overflow-hidden
            "
          >

            {levelMenus.map(
              (menu) => (
                <MenuRow
                  key={menu.id}
                  menu={menu}
                  children={menus
                    .filter(
                      (child) =>
                        child.parent_id === menu.id,
                    )
                    .sort(
                      (a, b) =>
                        a.order_number -
                        b.order_number,
                    )
                  }
                  onEdit={onEdit}
                  onAddChild={onAddChild}
                  onDelete={onDelete}
                  onToggle={onToggle}
                  showForm={
                    formMenuId === menu.id
                  }
                  form={form}
                  level={level}
                  loading={loading}
                  formMenuId={formMenuId}
                  onChange={onChange}
                  onSubmit={onSubmit}
                  onCancel={onCancel}
                />
              ),
            )}
          </div>

          {/* ==============================
              ADD LEVEL MENU
          ============================== */}

          {!openForm && (

            <div
              className="
                pt-4
                flex
                justify-end
              "
            >

              <ActionButton
                icon={Plus}
                onClick={onCreate}
              >
                Tambah Menu
              </ActionButton>
            </div>
          )}

          {/* ==============================
              LEVEL MENU FORM
          ============================== */}

          {isLevelFormOpen && (
            <div className="pt-4">
              <MenuForm
                level={level}
                parentMenu={null}
                form={form}
                loading={loading}
                onChange={onChange}
                onSubmit={onSubmit}
                onCancel={onCancel}
              />
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}