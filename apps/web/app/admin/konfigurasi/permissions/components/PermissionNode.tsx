//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionNode.tsx
//======================================================================

"use client";

import {
  ChevronDown,
  ChevronRight,
  Plus,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";

import PermissionForm from "./PermissionForm";
import { getPermissionActionLabel } from "../../permission-actions";

import type {
  PermissionFeature,
  PermissionActionRow as PermissionActionType,
  PermissionFormData,
} from "../types/permissions.types";

interface Props {
  nodes: PermissionFeature[];


  /*
   * Hanya satu feature yang boleh terbuka.
   */
  openFeature: string | null;

  onToggleFeature: (
    key: string
  ) => void;

  onAdd: (
    featureKey: string
  ) => void;

  /*
   * Tetap diterima dari parent component
   * agar interface tetap kompatibel.
   */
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

  form: PermissionFormData;

  formFeatureKey: string | null;

  onChange: <
    K extends keyof PermissionFormData
  >(
    key: K,
    value: PermissionFormData[K]
  ) => void;

  onSave: () => void;

  onCancel: () => void;
}

export default function PermissionNode({
  nodes,

  openFeature,

  onToggleFeature,

  onAdd,

  /*
   * Tidak digunakan lagi di dalam node.
   *
   * Permission sekarang dikelola sekaligus
   * melalui PermissionForm checkbox.
   */
  onEdit: _onEdit,
  onToggle: _onToggle,
  onDelete: _onDelete,

  form,
  formFeatureKey,

  onChange,
  onSave,
  onCancel,
}: Props) {

  return (
    <div className="divide-y divide-[var(--border-soft)]">

      {nodes.map((node) => {

        const hasChildren =
          Boolean(
            node.children?.length
          );

        /*
         * Default CLOSED.
         *
         * Hanya feature yang sedang aktif
         * yang mempunyai chevron terbuka.
         */
        const expanded =
          openFeature ===
          node.feature_key;

        /*
         * Form harus selalu mengikuti
         * feature yang sedang terbuka.
         */
        const formOpen =
          formFeatureKey === node.feature_key;

        return (
          <div
            key={node.feature_key}
            className="min-w-0 py-2"
          >

            {/* =================================================
                FEATURE ROW
            ================================================= */}

            <div
              className="
                flex
                min-w-0
                items-center
                gap-2
              "
            >

              {/* =================================================
                  CHEVRON
              ================================================= */}

              {hasChildren ? (
                <button
                  type="button"
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-md
                    text-[var(--text-soft)]
                    transition-all
                    duration-200
                    hover:bg-[var(--surface-soft)]
                    hover:text-[var(--fg)]
                  "
                  onClick={() =>
                    onToggleFeature(
                      node.feature_key
                    )
                  }
                  aria-expanded={expanded}
                  aria-label={
                    expanded
                      ? "Tutup feature"
                      : "Buka feature"
                  }
                >
                  {expanded ? (
                    <ChevronDown size={17} />
                  ) : (
                    <ChevronRight size={17} />
                  )}
                </button>
              ) : (
                <div
                  className="
                    h-7
                    w-7
                    shrink-0
                  "
                  aria-hidden="true"
                />
              )}

              {/* =================================================
                  ROW ACTION MENU
              ================================================= */}

              <div
                className="
                  shrink-0
                "
              >

                <RowActionMenu
                  actions={[
                    {
                      label:
                        "Atur Hak Akses",

                      icon: (
                        <Plus
                          size={16}
                        />
                      ),

                      /*
                       * openCreate() di usePermissions
                       * akan sekaligus membuka chevron,
                       * menutup feature sebelumnya,
                       * dan menampilkan form.
                       */
                      onClick: () =>
                        onAdd(
                          node.feature_key
                        ),
                    },
                  ]}
                />

              </div>

              {/* =================================================
                  FEATURE NAME
              ================================================= */}

              <div
                className="
                  min-w-0
                  flex-1
                  truncate
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {node.label}
              </div>

              {/* =================================================
                  ACTION SUMMARY
              ================================================= */}

              <div
                className="
                  flex
                  max-w-[60%]
                  shrink-0
                  flex-wrap
                  justify-end
                  gap-1
                "
              >

                {node.actions.map(
                  (
                    permission
                  ) => (
                    <span
                      key={
                        permission.id
                      }
                      className="
                        rounded-md
                        bg-[var(--brand-primary-soft)]
                        px-2
                        py-1
                        text-[11px]
                        font-semibold
                        text-[var(--primary)]
                      "
                    >
                      {
                      getPermissionActionLabel(permission.action)
                      }
                    </span>
                  )
                )}

              </div>

            </div>

            {/* =================================================
                PERMISSION FORM
                 
                Tidak ada lagi:
                 
                Company Profile . create
                Company Profile . delete
                Company Profile . read
                 
                Yang tampil langsung adalah satu form
                checkbox untuk seluruh action.
            ================================================= */}
            {formOpen && (
              <div
                className="ml-3 pt-2 sm:ml-9"
              >
                <PermissionForm
                  form={form}
                  existingActions={node.actions}
                  onChange={onChange}
                  onSave={onSave}
                  onCancel={onCancel}
                />
              </div>
            )}

            {/* =================================================
                CHILDREN

                Child hanya terlihat ketika feature parent
                yang bersangkutan sedang terbuka.
            ================================================= */}

            {hasChildren &&
              expanded && (
                <div
                  className="
                    ml-3 mt-2 border-l border-[var(--border-soft)] pl-3 sm:ml-5 sm:pl-5
                  "
                >

                  <PermissionNode
                    nodes={
                      node.children ?? []
                    }


                    openFeature={
                      openFeature
                    }

                    onToggleFeature={
                      onToggleFeature
                    }

                    onAdd={
                      onAdd
                    }

                    onEdit={
                      _onEdit
                    }

                    onToggle={
                      _onToggle
                    }

                    onDelete={
                      _onDelete
                    }

                    form={
                      form
                    }

                    formFeatureKey={
                      formFeatureKey
                    }

                    onChange={
                      onChange
                    }

                    onSave={
                      onSave
                    }

                    onCancel={
                      onCancel
                    }
                  />

                </div>
              )}

          </div>
        );
      })}

    </div>
  );
}
