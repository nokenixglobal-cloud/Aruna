//======================================================================
// apps\web\app\admin\konfigurasi\permissions\components\PermissionsTree.tsx
//======================================================================

"use client";

import {
  ChevronDown,
  ChevronRight,
  Layers3,
  Plus,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import RowActionMenu from "@/components/ui/common/RowActionMenu";

import PermissionForm from "./PermissionForm";
import PermissionNode from "./PermissionNode";
import { getPermissionActionLabel } from "../../permission-actions";

import type {
  PermissionGroup,
  PermissionActionRow as PermissionActionType,
  PermissionFormData,
} from "../types/permissions.types";

interface Props {
  groups: PermissionGroup[];

  openParent: string | null;
  openLevel: number | null;
  openFeature: string | null;

  onToggleParent: (
    key: string
  ) => void;

  onToggleLevel: (
    level: number
  ) => void;

  onToggleFeature: (
    key: string
  ) => void;

  onAdd: (
    featureKey: string
  ) => void;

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

export default function PermissionsTree({
  groups,

  openParent,
  openLevel,
  openFeature,

  onToggleParent,
  onToggleLevel,
  onToggleFeature,

  onAdd,
  onEdit,
  onToggle,
  onDelete,

  form,
  formFeatureKey,

  onChange,
  onSave,
  onCancel,
}: Props) {

  return (
    <div className="space-y-6">

      {Object.entries(
        groups.reduce(
          (
            result,
            group
          ) => {

            const level =
              group.level ?? 0;

            if (!result[level]) {
              result[level] = [];
            }

            result[level].push(
              group
            );

            return result;

          },
          {} as Record<
            number,
            PermissionGroup[]
          >
        )
      )
        .sort(
          ([a], [b]) =>
            Number(a) -
            Number(b)
        )
        .map(
          ([
            levelKey,
            levelGroups,
          ]) => {

            const level =
              Number(levelKey);

            const levelExpanded = openLevel === level;

            return (
              <GlassCard
                key={`level-${level}`}
                className="p-4 sm:p-6"
              >

                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg text-left sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
                  aria-expanded={levelExpanded}
                  onClick={() => onToggleLevel(level)}
                >
                  <span className="flex size-4 shrink-0 items-center justify-center text-[var(--text-soft)] sm:size-5">
                    {levelExpanded ? (
                      <ChevronDown size={18} aria-hidden="true" />
                    ) : (
                      <ChevronRight size={18} aria-hidden="true" />
                    )}
                  </span>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary-soft)] text-[var(--primary)] sm:size-10">
                    <Layers3 size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-[var(--fg)]">
                      {levelGroups[0]?.level_name ?? `Level ${level}`}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--text-soft)]">
                      Atur tindakan yang tersedia untuk menu dan fitur pada level ini.
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-[var(--surface-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--text-soft)]">
                    {levelGroups.length} menu
                  </span>
                </button>

                {/* =================================================
                    LEVEL CONTENT
                ================================================= */}

                {levelExpanded && (
                  <div
                    className="
                      ml-16 mt-4
                      sm:ml-[5.25rem]
                      border-t
                      border-[var(--border-soft)]
                    "
                  >

                    {levelGroups.map(
                      (group) => {

                        const expanded =
                          openParent ===
                          group.parent_key;

                        const rootFormOpen =
                          formFeatureKey ===
                          group.parent_key;

                        const hasChildren =
                          group.children.length >
                          0;

                        return (
                          <div
                            key={
                              group.parent_key
                            }
                            className="min-w-0 border-b border-[var(--border-soft)] py-3 last:border-b-0"
                          >

                            {/* =================================================
                                ROOT MENU ROW
                            ================================================= */}

                            <div
                              className="
                                -ml-9
                                flex
                                min-w-0
                                items-center
                                gap-2
                              "
                            >

                              {/* =================================================
                                  CHEVRON
                                  Hanya tampil jika memiliki child.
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
                                    transition-colors
                                    hover:bg-[var(--surface-soft)]
                                    hover:text-[var(--fg)]
                                  "
                                  onClick={() =>
                                    onToggleParent(
                                      group.parent_key
                                    )
                                  }
                                  aria-expanded={expanded}
                                  aria-label={
                                    expanded
                                      ? "Tutup menu"
                                      : "Buka menu"
                                  }
                                >

                                  {expanded ? (
                                    <ChevronDown
                                      size={18}
                                    />
                                  ) : (
                                    <ChevronRight
                                      size={18}
                                    />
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

                                      onClick: () =>
                                        onAdd(
                                          group.parent_key
                                        ),
                                    },
                                  ]}
                                />

                              </div>

                              {/* =================================================
                                  MENU NAME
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
                                {
                                  group.parent_label
                                }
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

                                {group.actions.map(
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
                                ROOT FORM
                                Tidak bergantung pada chevron.
                            ================================================= */}

                            {rootFormOpen && (
                              <div
                                className="
                                  ml-9
                                  pt-3
                                "
                              >

                                <PermissionForm
                                  form={form}
                                  existingActions={
                                    group.actions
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

                            {/* =================================================
                                CHILDREN
                                Hanya tampil ketika parent
                                benar-benar di-expand.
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
                                      group.children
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
                                      onEdit
                                    }
                                    onToggle={
                                      onToggle
                                    }
                                    onDelete={
                                      onDelete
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

                      }
                    )}

                  </div>
                )}

              </GlassCard>
            );

          }
        )}

    </div>
  );
}
