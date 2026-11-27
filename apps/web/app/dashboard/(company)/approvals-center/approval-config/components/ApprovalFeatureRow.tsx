// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\components\ApprovalFeatureRow.tsx
// ======================================================================

"use client";

import {
  useState,
} from "react";

import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";

import {
  getIcon,
} from "@/constants/icons";

import ApprovalModuleConfig from "./ApprovalModuleConfig";

import type {
  ApprovalCompanyRole,
  ApprovalFeatureAction,
  ApprovalFeatureConfig,
  ApprovalFeatureItem,
} from "../types/approval-config-ui.types";

// ======================================================================
// TYPES
// ======================================================================

export type ApprovalFeatureRowProps = {
  feature: ApprovalFeatureItem;

  roles: ApprovalCompanyRole[];

  config?: ApprovalFeatureConfig | null;

  selectedFeatureId?: string | null;

  draftConfig?: ApprovalFeatureConfig | null;

  configMode?: "add" | "edit" | null;

  onFeatureAction?: (
    feature: ApprovalFeatureItem,
    action: ApprovalFeatureAction,
  ) => void;

  /**
   * expanded = form konfigurasi feature ini.
   *
   * BUKAN hierarchy children.
   */
  expanded?: boolean;

  editing?: boolean;

  saving?: boolean;

  disabled?: boolean;

  onChangeConfig?: (
    config: ApprovalFeatureConfig,
  ) => void;

  onSaveConfig?: () => void;

  onCancelConfig?: () => void;
};

// ======================================================================
// COMPONENT
// ======================================================================

export default function ApprovalFeatureRow({
  feature,
  roles,
  config,
  selectedFeatureId = null,
  draftConfig = null,
  configMode = null,
  onFeatureAction,
  expanded = false,
  editing = false,
  saving = false,
  disabled = false,
  onChangeConfig,
  onSaveConfig,
  onCancelConfig,
}: ApprovalFeatureRowProps) {

  // ====================================================================
  // CHILDREN
  //
  // Punya children = NAVIGATOR.
  //
  // Navigator:
  // - tidak punya konfigurasi approval
  // - tidak membuka form
  // - hanya membuka/tutup children
  // ====================================================================

  const children =
    Array.isArray(
      feature.children,
    )
      ? feature.children
      : [];

  const hasChildren =
    children.length > 0;

  const isNavigator =
    hasChildren;


  // ====================================================================
  // HIERARCHY STATE
  // ====================================================================

  const [
    childrenExpanded,
    setChildrenExpanded,
  ] = useState(false);


  // ====================================================================
  // CONFIG STATUS
  //
  // Hanya leaf feature yang dianggap bisa dikonfigurasi.
  // ====================================================================

  const hasConfig =
    !isNavigator &&
    Boolean(
      config?.configured ??
        feature.configured,
    );

  const approvalActive =
    !isNavigator &&
    (
      config?.need_approval ??
      feature.need_approval
    );
  const usesAmountApproval =
    String(feature.raw?.menu?.route ?? "")
      .toLowerCase()
      .replace(/\/$/, "")
      .endsWith("/keuangan/pengeluaran");


  // ====================================================================
  // FEATURE ICON
  // ====================================================================

  const featureIconName =
    feature.icon ??
    feature.raw?.menu?.icon ??
    null;

  const FeatureIcon =
    getIcon(
      featureIconName,
    ) ??
    ShieldCheck;


  // ====================================================================
  // SELECTED STATE
  // ====================================================================

  const isSelected =
    !isNavigator &&
    selectedFeatureId ===
      feature.id;


  // ====================================================================
  // ROW CONFIG
  // ====================================================================

  const rowConfig =
    isSelected &&
    draftConfig
      ? draftConfig
      : config;


  const rowEditing =
    isSelected &&
    configMode !== null;


  // ====================================================================
  // ACTION
  // ====================================================================

  const handleAction = (
    action: ApprovalFeatureAction,
  ) => {
    if (
      disabled ||
      isNavigator
    ) {
      return;
    }

    onFeatureAction?.(
      feature,
      action,
    );
  };


  // ====================================================================
  // OPEN CONFIG
  //
  // HANYA LEAF FEATURE.
  //
  // Navigator tidak pernah masuk ke sini.
  // ====================================================================

  const handleOpenConfig = () => {
    if (
      disabled ||
      isNavigator
    ) {
      return;
    }

    if (isSelected && rowEditing) {
      onCancelConfig?.();
      return;
    }

    handleAction(
      hasConfig
        ? "edit"
        : "add",
    );
  };


  // ====================================================================
  // CHEVRON
  //
  // Hanya navigator yang memiliki chevron untuk
  // membuka atau menutup submenu.
  // ====================================================================

  const handleChevronClick = () => {
    if (
      disabled
    ) {
      return;
    }

    setChildrenExpanded((current) => !current);
  };


  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <div
      className="
        border-b
        border-[var(--border-soft)]
        last:border-b-0
      "
    >

      {/* ================================================================
          FEATURE / NAVIGATOR ROW
      ================================================================ */}

      <div
        role={!isNavigator ? "button" : undefined}
        tabIndex={!isNavigator && !disabled ? 0 : undefined}
        onClick={!isNavigator ? handleOpenConfig : undefined}
        onKeyDown={
          !isNavigator
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleOpenConfig();
                }
              }
            : undefined
        }
        className="
          flex
          min-h-[64px]
          items-center
          gap-2
          px-4
          py-3
          transition-colors
          hover:bg-[var(--card-hover)]
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-[var(--primary)]
        "
        aria-expanded={!isNavigator ? rowEditing : undefined}
        aria-label={!isNavigator ? `${rowEditing ? "Tutup" : hasConfig ? "Edit" : "Atur"} approval ${feature.label}` : undefined}
      >

        {/* ==============================================================
            CHEVRON
        ============================================================== */}

        {isNavigator && (
          <button
            type="button"
            onClick={handleChevronClick}
            disabled={disabled}
            aria-expanded={childrenExpanded}
            aria-label={
              childrenExpanded
                ? `Tutup ${feature.label}`
                : `Buka ${feature.label}`
            }
            className="
              flex h-7 w-7 shrink-0 items-center justify-center rounded-lg
              text-[var(--text-soft)] transition-colors
              hover:bg-[var(--card-hover)] hover:text-[var(--fg)]
              focus:outline-none focus-visible:ring-2
              focus-visible:ring-[var(--primary)]
              disabled:pointer-events-none disabled:opacity-50
            "
          >
            {childrenExpanded ? (
              <ChevronDown size={15} aria-hidden="true" />
            ) : (
              <ChevronRight size={15} aria-hidden="true" />
            )}
          </button>
        )}


        {/* ==============================================================
            FEATURE ICON
        ============================================================== */}

        <IconWrapper
          icon={
            FeatureIcon
          }
          variant="primary"
          size={15}
          className="
            h-9
            w-9
            shrink-0
            rounded-xl
          "
        />


        {/* ==============================================================
            FEATURE / NAVIGATOR INFO
        ============================================================== */}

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
              flex-wrap
              items-center
              gap-2
            "
          >

            {/* ==========================================================
                LABEL
                ----------------------------------------------------------
                Navigator:
                  tidak membuka form.

                Feature:
                  klik label membuka form.
            ========================================================== */}

            {isNavigator ? (

              <p
                className="
                  min-w-0
                  truncate
                  text-sm
                  font-semibold
                  text-[var(--fg)]
                "
                title={
                  feature.label
                }
              >
                {
                  feature.label
                }
              </p>

            ) : (
              <p
                className={`min-w-0 truncate text-sm font-semibold ${isSelected ? "text-[var(--primary)]" : "text-[var(--fg)]"}`}
                title={feature.label}
              >
                {feature.label}
              </p>
            )}


            {/* ==========================================================
                APPROVAL STATUS
                ----------------------------------------------------------
                Navigator tidak menampilkan status approval.
            ========================================================== */}

            {!isNavigator &&
              approvalActive && (
                <StatusPill
                  status="success"
                  label="APPROVAL"
                  icon={
                    <CheckCircle2
                      size={9}
                    />
                  }
                  size="xs"
                  variant="soft"
                />
              )}


            {/* ==========================================================
                CHILD COUNT
            ========================================================== */}

            {isNavigator && (
              <StatusPill
                color="blue"
                label={
                  `${children.length} child`
                }
                size="xs"
                variant="soft"
              />
            )}

          </div>


          {feature.description && (
            <p
              className="
                mt-0.5
                truncate
                text-[11px]
                leading-5
                text-[var(--text-soft)]
              "
              title={
                feature.description
              }
            >
              {
                feature.description
              }
            </p>
          )}

        </div>


        {/* ==============================================================
            APPROVER SUMMARY
            --------------------------------------------------------------
            Navigator tidak punya konfigurasi.
        ============================================================== */}

        {!isNavigator && (
          <div
            className="
              hidden
              max-w-[260px]
              shrink-0
              text-right
              sm:block
            "
          >

            <p
              className="
                truncate
                text-xs
                font-medium
                text-[var(--text-soft)]
              "
              title={
                approvalActive
                  ? usesAmountApproval
                    ? "Jabatan dipilih dari Limit Approval"
                    : getApproverSummary(
                      rowConfig,
                      roles,
                    )
                  : "Belum dikonfigurasi"
              }
            >
              {approvalActive
                ? usesAmountApproval
                  ? "Jabatan dipilih dari Limit Approval"
                  : getApproverSummary(
                    rowConfig,
                    roles,
                  )
                : "Belum dikonfigurasi"}
            </p>

          </div>
        )}

      </div>


      {/* ================================================================
          CHILDREN
          
          Navigator:
          
          Bidang Usaha
          └── Child A
              └── Child B
                  └── Child C
          
          Child A dan Child B yang masih mempunyai children
          tetap menjadi navigator.
      ================================================================ */}

      {isNavigator &&
        childrenExpanded &&
        children.length > 0 && (

          <div
            className="
              border-l
              border-[var(--border-soft)]
              pl-8
              sm:pl-10
            "
          >

            {children.map(
              (
                child,
              ) => (
                <ApprovalFeatureRow
                  key={
                    child.id
                  }

                  feature={
                    child
                  }

                  roles={
                    roles
                  }

                  config={
                    child.id ===
                      selectedFeatureId &&
                    draftConfig
                      ? draftConfig
                      : child.config
                  }

                  selectedFeatureId={
                    selectedFeatureId
                  }

                  draftConfig={
                    draftConfig
                  }

                  configMode={
                    configMode
                  }

                  expanded={
                    child.id ===
                    selectedFeatureId
                  }

                  editing={
                    child.id ===
                      selectedFeatureId &&
                    configMode !==
                      null
                  }

                  saving={
                    child.id ===
                      selectedFeatureId &&
                    saving
                  }

                  disabled={
                    disabled ||
                    (
                      child.id ===
                        selectedFeatureId &&
                      saving
                    )
                  }

                  onFeatureAction={
                    onFeatureAction
                  }

                  onChangeConfig={
                    child.id ===
                      selectedFeatureId
                      ? onChangeConfig
                      : undefined
                  }

                  onSaveConfig={
                    child.id ===
                      selectedFeatureId
                      ? onSaveConfig
                      : undefined
                  }

                  onCancelConfig={
                    child.id ===
                      selectedFeatureId
                      ? onCancelConfig
                      : undefined
                  }
                />
              ),
            )}

          </div>
        )}


      {/* ================================================================
          INLINE CONFIG
          
          FORM HANYA UNTUK LEAF FEATURE.
          
          Contoh:
          
          Bidang Usaha              ← navigator
          └── Child A               ← navigator
              └── Child B           ← navigator
                  └── Child C       ← FEATURE
                      └── [FORM]
          
          Form TIDAK PERNAH muncul di:
          - Bidang Usaha
          - Child A
          - Child B
      ================================================================ */}

      {!isNavigator &&
        isSelected &&
        rowEditing &&
        rowConfig &&
        onChangeConfig &&
        onSaveConfig && (

          <div
            className="
              border-t
              border-[var(--border-soft)]
            "
          >

            <ApprovalModuleConfig
              config={
                rowConfig
              }

              roles={
                roles
              }

              saving={
                saving
              }

              disabled={
                disabled
              }

              onChange={
                onChangeConfig
              }

              onSave={
                onSaveConfig
              }

              onCancel={
                onCancelConfig
              }

              onDelete={
                hasConfig
                  ? () => handleAction("delete")
                  : undefined
              }
            />

          </div>

        )}

    </div>
  );
}

// ======================================================================
// APPROVER SUMMARY
// ======================================================================

function getApproverSummary(
  config:
    | ApprovalFeatureConfig
    | null
    | undefined,

  roles:
    | ApprovalCompanyRole[]
    | undefined,
): string {

  if (
    !config ||
    !roles?.length
  ) {
    return "Belum ada approver";
  }


  const roleIds =
    getSelectedRoleIds(
      config.workflow_steps,
    );


  if (
    roleIds.length === 0
  ) {
    return "Belum ada approver";
  }


  const roleNames =
    roleIds
      .map(
        (
          roleId,
        ) =>
          roles.find(
            (
              role,
            ) =>
              String(
                role.id,
              ) ===
              roleId,
          )?.name ??
          null,
      )
      .filter(
        (
          name,
        ): name is string =>
          Boolean(name),
      );


  if (
    roleNames.length === 0
  ) {
    return "Belum ada approver";
  }


  if (
    roleNames.length <= 2
  ) {
    return roleNames.join(
      ", ",
    );
  }


  return `${roleNames
    .slice(
      0,
      2,
    )
    .join(
      ", ",
    )} +${
    roleNames.length -
    2
  }`;
}

// ======================================================================
// GET SELECTED ROLE IDS
// ======================================================================

function getSelectedRoleIds(
  steps:
    | ApprovalFeatureConfig[
        "workflow_steps"
      ]
    | undefined,
): string[] {

  if (
    !Array.isArray(
      steps,
    )
  ) {
    return [];
  }


  const roleIds: string[] =
    [];


  for (
    const step of
      steps
  ) {

    if (
      !Array.isArray(
        step?.role_ids,
      )
    ) {
      continue;
    }


    for (
      const roleId of
        step.role_ids
    ) {

      if (
        typeof roleId !==
        "string"
      ) {
        continue;
      }


      const normalized =
        roleId.trim();


      if (
        !normalized
      ) {
        continue;
      }


      roleIds.push(
        normalized,
      );
    }
  }


  return Array.from(
    new Set(
      roleIds,
    ),
  );
}

