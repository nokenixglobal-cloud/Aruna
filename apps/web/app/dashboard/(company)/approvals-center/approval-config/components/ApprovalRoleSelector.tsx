// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\components\ApprovalRoleSelector.tsx
// ======================================================================

"use client";

import {
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import CheckboxFilterItem from "@/components/ui/forms/CheckboxFilterItem";

import type {
  ApprovalCompanyRole,
} from "../types/approval-config.types";


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalRoleSelectorProps = {
  roles: ApprovalCompanyRole[];

  selectedRoleIds: string[];

  onChange: (
    roleIds: string[],
  ) => void;

  disabled?: boolean;

  multiple?: boolean;

  placeholder?: string;
};


// ======================================================================
// COMPONENT
// ======================================================================

export default function ApprovalRoleSelector({
  roles,
  selectedRoleIds,
  onChange,
  disabled = false,
  multiple = true,
  placeholder = "Pilih Jabatan",
}: ApprovalRoleSelectorProps) {

  // ====================================================================
  // STATE
  // ====================================================================

  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    search,
    setSearch,
  ] = useState("");


  // ====================================================================
  // ACTIVE ROLES
  // ====================================================================

  const activeRoles =
    useMemo(
      () =>
        roles.filter(
          (
            role,
          ) =>
            role.is_active !== false,
        ),
      [roles],
    );


  // ====================================================================
  // FILTER ROLES
  // ====================================================================

  const filteredRoles =
    useMemo(() => {

      const keyword =
        search
          .trim()
          .toLowerCase();

      if (!keyword) {
        return activeRoles;
      }

      return activeRoles.filter(
        (
          role,
        ) => {

          const name =
            role.name
              .toLowerCase();

          const description =
            role.description
              ?.toLowerCase() ?? "";

          return (
            name.includes(
              keyword,
            ) ||
            description.includes(
              keyword,
            )
          );
        },
      );

    }, [
      activeRoles,
      search,
    ]);


  // ====================================================================
  // SELECTED ROLES
  // ====================================================================

  const selectedRoles =
    useMemo(
      () =>
        activeRoles.filter(
          (
            role,
          ) =>
            selectedRoleIds.includes(
              role.id,
            ),
        ),
      [
        activeRoles,
        selectedRoleIds,
      ],
    );


  // ====================================================================
  // CLOSE
  // ====================================================================

  const closeSelector = () => {
    setOpen(false);
    setSearch("");
  };


  // ====================================================================
  // TOGGLE ROLE
  // ====================================================================

  const toggleRole = (
    roleId: string,
    checked: boolean,
  ) => {

    if (disabled) {
      return;
    }

    // --------------------------------------------------------------
    // SINGLE SELECT
    // --------------------------------------------------------------

    if (!multiple) {

      onChange(
        checked
          ? [roleId]
          : [],
      );

      closeSelector();

      return;
    }


    // --------------------------------------------------------------
    // MULTIPLE SELECT
    // --------------------------------------------------------------

    if (checked) {

      if (
        selectedRoleIds.includes(
          roleId,
        )
      ) {
        return;
      }

      onChange([
        ...selectedRoleIds,
        roleId,
      ]);

      return;
    }


    onChange(
      selectedRoleIds.filter(
        (
          id,
        ) =>
          id !== roleId,
      ),
    );
  };


  // ====================================================================
  // REMOVE ROLE
  // ====================================================================

  const removeRole = (
    roleId: string,
  ) => {

    if (disabled) {
      return;
    }

    onChange(
      selectedRoleIds.filter(
        (
          id,
        ) =>
          id !== roleId,
      ),
    );
  };


  // ====================================================================
  // CLEAR
  // ====================================================================

  const clearRoles = () => {

    if (disabled) {
      return;
    }

    onChange([]);
  };


  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <div
      className="
        relative
        w-full
      "
    >

      {/* ================================================================
          LABEL
      ================================================================ */}

      <div
        className="
          mb-2
          flex
          items-center
          justify-between
          gap-3
        "
      >

        <div
          className="
            flex
            items-center
            gap-2
          "
        >

          <IconWrapper
            icon={ShieldCheck}
            variant="primary"
            size={13}
            className="
              h-6
              w-6
              rounded-lg
            "
          />

          <span
            className="
              text-xs
              font-bold
              uppercase
              tracking-[0.08em]
              text-[var(--text-soft)]
            "
          >
            Pejabat Approval
          </span>

        </div>


        {selectedRoles.length > 0 && (

          <StatusPill
            color="blue"
            label={`${selectedRoles.length} dipilih`}
            size="xs"
            variant="soft"
          />

        )}

      </div>


      {/* ================================================================
          TRIGGER
      ================================================================ */}

      <ActionButton
        type="button"
        fullWidth
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() =>
          setOpen(
            (
              current,
            ) => !current,
          )
        }
        className="
          min-h-11
          justify-between
          text-left
          font-normal
        "
      >

        <span
          className="
            min-w-0
            flex-1
            truncate
          "
        >
          {selectedRoles.length === 0
            ? placeholder
            : selectedRoles
                .map(
                  (
                    role,
                  ) =>
                    role.name,
                )
                .join(", ")}
        </span>


        <IconAction
          variant="chevron-down"
          size="sm"
          interactive={false}
          className={
            open
              ? "rotate-180"
              : ""
          }
        />

      </ActionButton>


      {/* ================================================================
          DROPDOWN
      ================================================================ */}

      {open && !disabled && (

        <>

          {/* ============================================================
              BACKDROP
          ============================================================ */}

          <button
            type="button"
            aria-label="Tutup pilihan role"
            className="
              fixed
              inset-0
              z-10
              cursor-default
            "
            onClick={
              closeSelector
            }
          />


          {/* ============================================================
              PANEL
          ============================================================ */}

          <GlassCard
            mode="soft"
            className="
              absolute
              left-0
              right-0
              z-20
              mt-2
              max-h-[390px]
              overflow-hidden
              p-0
              shadow-xl
            "
          >

            {/* ==========================================================
                SEARCH
            ========================================================== */}

            <div
              className="
                flex
                items-center
                gap-2
                border-b
                border-[var(--border-soft)]
                px-3
                py-2.5
              "
            >

              <Search
                size={15}
                className="
                  shrink-0
                  text-[var(--text-soft)]
                "
                aria-hidden="true"
              />


              <input
                type="text"
                value={search}
                onChange={(
                  event,
                ) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Cari jabatan..."
                autoFocus
                className="
                  h-9
                  min-w-0
                  flex-1
                  bg-transparent
                  text-sm
                  text-[var(--fg)]
                  outline-none
                  placeholder:text-[var(--text-soft)]
                "
              />


              <IconAction
                variant="close"
                size="sm"
                onClick={
                  closeSelector
                }
                title="Tutup pilihan jabatan"
              />

            </div>


            {/* ==========================================================
                ROLE LIST
            ========================================================== */}

            <div
              className="
                max-h-64
                overflow-y-auto
                p-2
              "
            >

              {filteredRoles.length === 0 ? (

                <EmptyState
                  title="Jabatan tidak ditemukan"
                  description={
                    search
                      ? `Tidak ada jabatan yang cocok dengan "${search}".`
                      : "Belum ada jabatan aktif yang tersedia."
                  }
                  icon={
                    <IconWrapper
                      icon={ShieldCheck}
                      variant="primary"
                      size={22}
                      className="
                        h-10
                        w-10
                        rounded-xl
                      "
                    />
                  }
                  variant="compact"
                />

              ) : (

                filteredRoles.map(
                  (
                    role,
                  ) => {

                    const selected =
                      selectedRoleIds.includes(
                        role.id,
                      );

                    return (
                      <CheckboxFilterItem
                        key={role.id}
                        label={role.name}
                        description={
                          role.description ??
                          undefined
                        }
                        icon={
                          <IconWrapper
                            icon={ShieldCheck}
                            variant="primary"
                            size={14}
                            className="
                              h-8
                              w-8
                              rounded-lg
                            "
                          />
                        }
                        checked={selected}
                        disabled={disabled}
                        onChange={(
                          checked,
                        ) =>
                          toggleRole(
                            role.id,
                            checked,
                          )
                        }
                        size="sm"
                        variant="soft"
                        fullWidth
                      />
                    );
                  },
                )

              )}

            </div>


            {/* ==========================================================
                FOOTER
            ========================================================== */}

            {multiple && (
              <div
                className="
                  flex
                  items-center
                  justify-end
                  border-t
                  border-[var(--border-soft)]
                  px-3
                  py-2.5
                "
              >
                <ActionButton
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={
                    disabled ||
                    selectedRoles.length === 0
                  }
                  onClick={
                    closeSelector
                  }
                >
                  Pilih Jabatan
                </ActionButton>
              </div>
            )}

          </GlassCard>

        </>

      )}


      {/* ================================================================
          SELECTED ROLE CHIPS
      ================================================================ */}

      {multiple &&
        selectedRoles.length > 0 && (

        <div
          className="
            mt-2
            flex
            flex-wrap
            gap-1.5
          "
        >

          {selectedRoles.map(
            (
              role,
            ) => (

              <StatusPill
                key={role.id}
                color="blue"
                size="xs"
                variant="soft"
                label={role.name}
                className="
                  cursor-default
                "
              >

                <span
                  className="
                    flex
                    items-center
                    gap-1
                  "
                >

                  <span
                    className="
                      max-w-[180px]
                      truncate
                    "
                  >
                    {role.name}
                  </span>


                  <IconAction
                    variant="close"
                    size="sm"
                    onClick={() =>
                      removeRole(
                        role.id,
                      )
                    }
                    title={`Hapus ${role.name}`}
                    className="
                      h-4
                      w-4
                      [&_svg]:h-2.5
                      [&_svg]:w-2.5
                    "
                  />

                </span>

              </StatusPill>

            ),
          )}

        </div>

      )}

    </div>
  );
}
