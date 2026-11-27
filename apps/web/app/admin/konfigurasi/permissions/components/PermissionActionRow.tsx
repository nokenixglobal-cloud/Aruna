//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionActionRow.tsx
//======================================================================

"use client";

import {
  Eye,
  Pencil,
  Power,
  Trash2,
  Plus,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";

import type {
  PermissionActionRow as PermissionActionType,
} from "../types/permissions.types";

interface Props {
  featureKey: string;

  permission?: PermissionActionType;

  depth?: number;

  onEdit: (
    featureKey: string,
    permission: PermissionActionType
  ) => void;

  onToggle: (
    id: number,
    active: boolean
  ) => void;

  onDelete: (
    id: number
  ) => void;

  /* =====================================================
     FEATURE MENU MODE
  ===================================================== */

  showMenuOnly?: boolean;

  onAdd?: () => void;
}

export default function PermissionActionRow({
  featureKey,
  permission,
  depth = 0,
  onEdit,
  onToggle,
  onDelete,
  showMenuOnly = false,
  onAdd,
}: Props) {

  /* =====================================================
     FEATURE MENU MODE
  ===================================================== */

  if (showMenuOnly) {

    return (

      <div
        className="
          shrink-0
        "
      >

        <RowActionMenu
          actions={[

            /* ===============================
               TAMBAH ACTION
            =============================== */

            {
              label:
                "Tambah Action",

              icon: (
                <Plus
                  size={16}
                />
              ),

              onClick: () =>
                onAdd?.(),
            },

            /* ===============================
               EDIT FEATURE
            =============================== */

            {
              label:
                "Edit",

              icon: (
                <Pencil
                  size={16}
                />
              ),

              onClick: () => {
                if (!permission) {
                  return;
                }

                onEdit(
                  featureKey,
                  permission
                );
              },
            },

            /* ===============================
               NONAKTIF / AKTIF
            =============================== */

            ...(permission
              ? [
                  {
                    label:
                      permission.is_active
                        ? "Nonaktifkan"
                        : "Aktifkan",

                    icon: (
                      <Power
                        size={16}
                      />
                    ),

                    onClick: () =>
                      onToggle(
                        permission.id,
                        permission.is_active
                      ),
                  },
                ]
              : []),

            /* ===============================
               HAPUS
            =============================== */

            ...(permission
              ? [
                  {
                    label:
                      "Hapus",

                    icon: (
                      <Trash2
                        size={16}
                      />
                    ),

                    danger:
                      true,

                    onClick: () =>
                      onDelete(
                        permission.id
                      ),
                  },
                ]
              : []),

          ]}
        />

      </div>

    );
  }

  /* =====================================================
     NORMAL PERMISSION ACTION
  ===================================================== */

  if (!permission) {
    return null;
  }

  return (

    <div
      className="
        flex
        items-center
        gap-3
        rounded-xl
        border
        border-slate-200
        bg-white
        px-3
        py-2
        dark:border-white/10
        dark:bg-slate-900
      "
      style={{
        marginLeft:
          depth * 18,
      }}
    >

      {/* =================================================
          ROW ACTION
      ================================================= */}

      <RowActionMenu
        actions={[

          {
            label:
              "Detail",

            icon: (
              <Eye
                size={16}
              />
            ),

            onClick:
              () => {},
          },

          {
            label:
              "Edit",

            icon: (
              <Pencil
                size={16}
              />
            ),

            onClick:
              () =>
                onEdit(
                  featureKey,
                  permission
                ),
          },

          {
            label:
              permission.is_active
                ? "Nonaktifkan"
                : "Aktifkan",

            icon: (
              <Power
                size={16}
              />
            ),

            onClick:
              () =>
                onToggle(
                  permission.id,
                  permission.is_active
                ),
          },

          {
            label:
              "Hapus",

            icon: (
              <Trash2
                size={16}
              />
            ),

            danger:
              true,

            onClick:
              () =>
                onDelete(
                  permission.id
                ),
          },

        ]}
      />

      {/* =================================================
          PERMISSION NAME
      ================================================= */}

      <div
        className="
          flex-1
          min-w-0
          font-mono
          text-sm
        "
      >

        <span
          className="
            text-slate-500
            dark:text-slate-400
          "
        >
          {featureKey}
        </span>

        <span className="mx-1">
          .
        </span>

        <span
          className="
            font-semibold
            text-indigo-600
            dark:text-indigo-400
          "
        >
          {permission.action}
        </span>

      </div>

      {/* =================================================
          STATUS
      ================================================= */}

      <StatusPill
        active={
          permission.is_active
        }
      />

    </div>

  );
}