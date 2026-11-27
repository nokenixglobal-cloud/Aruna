//===============================================================
// apps\web\app\admin\konfigurasi\roles\components\RolesTable.tsx
//===============================================================

"use client";

import { useState } from "react";

import {
  Pencil,
  Plus,
  Power,
  ShieldCheck,
  ShieldX,
  Trash2,
  Layers3,
} from "lucide-react";

import RowActionMenu from "@/components/ui/common/RowActionMenu";
import StatusPill from "@/components/ui/common/StatusPill";
import GlassCard from "@/components/ui/cards/GlassCard";
import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";

import type {
  RoleRow,
  RoleScope,
  RoleScopeGroup,
} from "../types/roles.types";


/* ============================================================
   PROPS
============================================================ */

interface Props {
  groups: RoleScopeGroup[];
  onAddRole: (scopeId: string) => void;

  /* -------------------- ROLE -------------------- */

  onEdit: (
    role: RoleRow,
  ) => void;

  onToggle: (
    id: string,
    active: boolean,
  ) => void;

  onDelete: (
    id: string,
  ) => void;

  /* -------------------- SCOPE -------------------- */

  onEditScope: (
    scope: RoleScope,
  ) => void;

  onToggleScope: (
    id: string,
    active: boolean,
  ) => void;

  onDeleteScope: (
    id: string,
  ) => void;
}


/* ============================================================
   COMPONENT
============================================================ */

export default function RolesTable({
  groups,
  onAddRole,

  onEdit,
  onToggle,
  onDelete,

  onEditScope,
  onToggleScope,
  onDeleteScope,
}: Props) {

  const [
    openScopeId,
    setOpenScopeId,
  ] = useState<string | null>(null);


  /* ==========================================================
     EMPTY STATE
  ========================================================== */

  if (groups.length === 0) {
    return (
      <div
        className="
          rounded-2xl
          border
          border-dashed
          border-[var(--border-soft)]
          bg-[var(--surface)]
          px-6
          py-12
          text-center
        "
      >

        <Layers3
          size={32}
          className="
            mx-auto
            text-[var(--text-soft)]
          "
        />

        <p
          className="
            mt-3
            text-sm
            font-semibold
            text-[var(--fg)]
          "
        >
          Belum ada scope
        </p>

        <p
          className="
            mt-1
            text-xs
            text-[var(--text-muted)]
          "
        >
          Buat scope terlebih dahulu
          sebelum menambahkan role.
        </p>

      </div>
    );
  }


  /* ==========================================================
     RENDER
  ========================================================== */

  return (
    <div
      className="
        space-y-4
      "
    >

      {groups.map((group) => {

        const scope =
          group.scope;

        const isOpen =
          openScopeId ===
          scope.id;


        /* ====================================================
           TOGGLE SCOPE
        ==================================================== */

        const toggleScope = () => {
          setOpenScopeId(
            isOpen
              ? null
              : scope.id,
          );
        };


        return (
          <GlassCard
            key={scope.id}
            className="
              overflow-hidden
            "
          >

            {/* =================================================
                SCOPE HEADER
            ================================================= */}

            <div
              className={`
                flex
                items-center
                gap-3
                p-5
                transition-colors
                ${
                  isOpen
                    ? "border-b border-[var(--border-soft)]"
                    : ""
                }
              `}
            >


              {/* =================================================
                  CHEVRON
              ================================================= */}

              <div
                className="
                  shrink-0
                "
              >

                <IconAction
                  variant={
                    isOpen
                      ? "chevron-down"
                      : "chevron-right"
                  }
                  style="ghost"
                  size="md"
                  title={
                    isOpen
                      ? "Tutup scope"
                      : "Buka scope"
                  }
                  onClick={
                    toggleScope
                  }
                />

              </div>
              
              {/* =================================================
                  SCOPE ACTION
                  POSISI SAMA DENGAN ACTION ROLE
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
                        "Edit Scope",

                      icon: (
                        <Pencil
                          size={16}
                        />
                      ),

                      onClick: () =>
                        onEditScope(
                          scope,
                        ),
                    },

                    {
                      label:
                        scope.is_active
                          ? "Nonaktifkan Scope"
                          : "Aktifkan Scope",

                      icon: (
                        <Power
                          size={16}
                        />
                      ),

                      onClick: () =>
                        onToggleScope(
                          scope.id,
                          scope.is_active,
                        ),
                    },

                    {
                      label:
                        "Hapus Scope",

                      danger:
                        true,

                      icon: (
                        <Trash2
                          size={16}
                        />
                      ),

                      onClick: () =>
                        onDeleteScope(
                          scope.id,
                        ),
                    },
                  ]}
                />

              </div>


              {/* =================================================
                  SCOPE ICON
              ================================================= */}

              <div
                className="
                  flex
                  h-11
                  w-11
                  shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >

                <Layers3
                  size={21}
                  strokeWidth={2}
                />

              </div>


              {/* =================================================
                  SCOPE INFO
              ================================================= */}

              <div
                className="
                  min-w-0
                  flex-1
                "
              >

                <div
                  className="
                    flex
                    min-w-0
                    items-center
                    gap-2
                  "
                >

                  <h3
                    className="
                      truncate
                      text-base
                      font-bold
                      text-[var(--fg)]
                    "
                  >
                    {scope.name}
                  </h3>

                  <StatusPill
                    active={
                      scope.is_active
                    }
                  />

                </div>

                <p
                  className="
                    mt-0.5
                    truncate
                    text-xs
                    leading-5
                    text-[var(--text-soft)]
                  "
                >
                  {scope.description ||
                    "Belum ada deskripsi scope."}
                </p>

              </div>


              {/* =================================================
                  ROLE COUNT
              ================================================= */}

              <div
                className="
                  inline-flex
                  shrink-0
                  items-center
                  rounded-full
                  bg-[var(--surface-soft)]
                  px-3
                  py-1.5
                  text-xs
                  font-semibold
                  text-[var(--text-soft)]
                "
              >

                {group.roles.length}{" "}

                {group.roles.length === 1
                  ? "Role"
                  : "Roles"}

              </div>

            </div>


            {/* =================================================
                COLLAPSIBLE CONTENT
            ================================================= */}

            {isOpen && (
              <>

                {/* =================================================
                    ROLE LIST
                ================================================= */}

                {group.roles.length === 0 ? (

                  <div
                    className="
                      px-5
                      py-10
                      text-center
                    "
                  >

                    <ShieldX
                      size={28}
                      className="
                        mx-auto
                        text-[var(--text-soft)]
                      "
                    />

                    <p
                      className="
                        mt-3
                        text-sm
                        text-[var(--text-soft)]
                      "
                    >
                      Belum ada role pada
                      scope ini.
                    </p>

                  </div>

                ) : (

                  <div className="ml-8 sm:ml-20">

                    {group.roles.map(
                      (role) => (

                        <div
                          key={role.id}
                          className="
                            border-b
                            border-[var(--border-soft)]
                            px-5
                            py-2.5
                            last:border-b-0
                            transition-colors
                            hover:bg-[var(--brand-primary-soft)]/30
                          "
                        >

                          <div
                            className="
                              flex
                              w-full
                              flex-col
                              gap-4
                              lg:flex-row
                              lg:items-center
                            "
                          >

                            {/* =================================================
                                ROLE ACTION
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
                                      "Edit",

                                    icon: (
                                      <Pencil
                                        size={16}
                                      />
                                    ),

                                    onClick:
                                      () =>
                                        onEdit(
                                          role,
                                        ),
                                  },

                                  {
                                    label:
                                      role.is_active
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
                                          role.id,
                                          role.is_active,
                                        ),
                                  },

                                  {
                                    label:
                                      "Hapus",

                                    danger:
                                      true,

                                    icon: (
                                      <Trash2
                                        size={16}
                                      />
                                    ),

                                    onClick:
                                      () =>
                                        onDelete(
                                          role.id,
                                        ),
                                  },
                                ]}
                              />

                            </div>


                            {/* =================================================
                                STATUS DOT
                            ================================================= */}

                            <span
                              className={`
                                h-2.5
                                w-2.5
                                shrink-0
                                rounded-full
                                ${
                                  role.is_active
                                    ? "bg-emerald-500"
                                    : "bg-slate-300 dark:bg-slate-600"
                                }
                              `}
                            />


                            {/* =================================================
                                ROLE ICON
                            ================================================= */}

                            <div
                              className="
                                flex
                                h-10
                                w-10
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                bg-[var(--brand-primary-soft)]
                                text-[var(--brand-primary)]
                              "
                            >

                              {role.is_active ? (

                                <ShieldCheck
                                  size={19}
                                />

                              ) : (

                                <ShieldX
                                  size={19}
                                />

                              )}

                            </div>


                            {/* =================================================
                                ROLE INFO
                            ================================================= */}

                            <div
                              className="
                                min-w-0
                                flex-1
                              "
                            >

                              <div
                                className="
                                  truncate
                                  text-sm
                                  text-[var(--fg)]
                                "
                              >

                                <span
                                  className="
                                    font-bold
                                  "
                                >
                                  {role.name}
                                </span>

                                {role.description && (
                                  <>

                                    <span
                                      className="
                                        mx-2
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      |
                                    </span>

                                    <span
                                      className="
                                        font-normal
                                        text-[var(--text-soft)]
                                      "
                                    >
                                      {
                                        role.description
                                      }
                                    </span>

                                  </>
                                )}

                              </div>

                            </div>


                            {/* =================================================
                                ROLE STATUS
                            ================================================= */}

                            <div
                              className="
                                shrink-0
                              "
                            >

                              <StatusPill
                                active={
                                  role.is_active
                                }
                              />

                            </div>

                          </div>


                        </div>

                      ),
                    )}

                  </div>

                )}


                <div className="flex justify-end border-t border-[var(--border-soft)] px-5 py-3">
                  <ActionButton size="sm" variant="outline" icon={Plus} onClick={() => onAddRole(scope.id)}>
                    Tambah Role
                  </ActionButton>
                </div>
              </>
            )}

          </GlassCard>
        );
      })}

    </div>
  );
}