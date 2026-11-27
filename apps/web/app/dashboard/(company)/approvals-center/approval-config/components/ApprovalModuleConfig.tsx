// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\components\ApprovalModuleConfig.tsx
// ======================================================================

"use client";

import {
  CheckCircle2,
  CircleAlert,
  Trash2,
  Save,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import Toggle from "@/components/ui/forms/Toggle";

import ApprovalWorkflowSteps from "./ApprovalWorkflowSteps";

import type {
  ApprovalCompanyRole,
  ApprovalFeatureConfig,
} from "../types/approval-config-ui.types";


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalModuleConfigProps = {
  config: ApprovalFeatureConfig;

  roles: ApprovalCompanyRole[];

  saving?: boolean;

  disabled?: boolean;

  onChange: (
    config: ApprovalFeatureConfig,
  ) => void;

  onSave: () => void;

  onCancel?: () => void;

  onDelete?: () => void;
};


// ======================================================================
// COMPONENT
// ======================================================================

export default function ApprovalModuleConfig({
  config,
  roles,
  saving = false,
  disabled = false,
  onChange,
  onSave,
  onCancel,
  onDelete,
}: ApprovalModuleConfigProps) {

  const isDisabled =
    disabled ||
    saving;
  const isExpenseAmountApproval =
    String(config.menu_route ?? "")
      .toLowerCase()
      .replace(/\/$/, "")
      .endsWith("/keuangan/pengeluaran");


  // ====================================================================
  // UPDATE CONFIG
  // ====================================================================

  const updateConfig = (
    patch: Partial<ApprovalFeatureConfig>,
  ) => {

    if (isDisabled) {
      return;
    }


    onChange({
      ...config,
      ...patch,
    });

  };


  // ====================================================================
  // TOGGLE APPROVAL
  // ====================================================================

  const toggleApproval = (
    checked: boolean,
  ) => {

    if (isDisabled) {
      return;
    }


    updateConfig({

      need_approval:
        checked,

      workflow_mode:
        "SEQ",

      workflow_steps:
        checked && !isExpenseAmountApproval
          ? normalizeSequentialSteps(config.workflow_steps)
          : [],

    });

  };


  // ====================================================================
  // CHANGE WORKFLOW STEPS
  // ====================================================================

  const changeWorkflowSteps = (
    steps:
      ApprovalFeatureConfig["workflow_steps"],
  ) => {

    if (isDisabled) {
      return;
    }


    updateConfig({

      workflow_mode:
        "SEQ",

      workflow_steps:
        normalizeWorkflowSteps(
          steps,
        ),

    });

  };


  const sequentialSteps = normalizeSequentialSteps(config.workflow_steps);


  // ====================================================================
  // VALIDATION
  // ====================================================================

  const hasIncompleteWorkflow =
    !isExpenseAmountApproval &&
    config.need_approval &&
    (
      sequentialSteps.length ===
      0 ||
      sequentialSteps.some(
        (
          step,
        ) =>
          normalizeRoleIds(
            step.role_ids,
          ).length === 0,
      )
    );


  const canSave =
    !isDisabled &&
    (
      !config.need_approval ||
      !hasIncompleteWorkflow
    );


  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <GlassCard
      mode="soft"
      className="
        relative
        mx-3
        my-3
        overflow-hidden
        border-[var(--primary)]/20
        bg-[var(--brand-primary-soft)]
        p-0
        sm:mx-4
      "
    >

      {/* ================================================================
          TOP ACCENT
      ================================================================ */}

      <div
        className="h-1 w-full"
        style={{
          background:
            config.need_approval
              ? "var(--success)"
              : "var(--border-soft)",
        }}
      />


      <div
        className="
          space-y-5
          p-4
          sm:p-5
        "
      >

        {/* ==============================================================
            HEADER
        ============================================================== */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-3
          "
        >

          <div
            className="
              flex
              min-w-0
              items-start
              gap-3
            "
          >

            <IconWrapper
              icon={ShieldCheck}
              variant="primary"
              size={18}
              className="
                h-10
                w-10
                shrink-0
                rounded-xl
              "
            />


            <div
              className="
                min-w-0
              "
            >

              <div
                className="
                  flex
                  flex-wrap
                  items-center
                  gap-2
                "
              >

                <h3
                  className="
                    text-sm
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  Konfigurasi Approval
                </h3>


                {config.need_approval && (

                  <StatusPill
                    status="success"
                    label="APPROVAL AKTIF"
                    icon={
                      <CheckCircle2
                        size={10}
                      />
                    }
                    size="xs"
                    variant="soft"
                  />

                )}

              </div>


              <p
                className="
                  mt-1
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                {config.menu_label}
              </p>

            </div>

          </div>

        </div>


        {/* ==============================================================
            APPROVAL TOGGLE
        ============================================================== */}

        <GlassCard
          mode="soft"
          className="
            p-3
            sm:p-3.5
          "
        >

          <div
            className="
              flex
              flex-row
              items-center
              gap-3
            "
          >

            <IconWrapper
              icon={Workflow}
              variant="primary"
              size={15}
              className="
                h-8
                w-8
                shrink-0
                rounded-lg
              "
            />


            <Toggle
              checked={
                config.need_approval
              }
              onCheckedChange={
                toggleApproval
              }
              disabled={
                isDisabled
              }
              loading={
                saving
              }
              variant="success"
              size="md"
              aria-label="Gunakan Approval"
              className="
                shrink-0
              "
            />


            <div
              className="
                min-w-0
                flex-1
              "
            >

              <p
                className="
                  text-sm
                  font-bold
                  leading-5
                  text-[var(--fg)]
                "
              >
                Gunakan Approval
              </p>


              <p
                className="
                  text-xs
                  leading-5
                  text-[var(--text-soft)]
                "
              >
                {isExpenseAmountApproval
                  ? "Aktifkan persetujuan Pengeluaran. Jabatan approver dipilih otomatis berdasarkan nominal di Limit Approval."
                  : "Aktifkan workflow approval untuk feature ini."}
              </p>

            </div>

          </div>

        </GlassCard>


        {/* ==============================================================
            WORKFLOW
        ============================================================== */}

        {config.need_approval && isExpenseAmountApproval && (
          <GlassCard mode="soft" className="border-[var(--primary)]/15 bg-[var(--brand-primary-soft)] p-4">
            <div className="flex items-start gap-3">
              <IconWrapper icon={ShieldCheck} variant="primary" size={15} className="h-8 w-8 shrink-0 rounded-lg" />
              <div>
                <p className="text-xs font-bold text-[var(--fg)]">Approver mengikuti batas nominal</p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-soft)]">
                  Sistem memilih jabatan aktif dengan batas persetujuan terendah yang masih mencukupi. Atur rentang dan jabatan approver di Keuangan → Pengaturan → Limit Approval.
                </p>
              </div>
            </div>
          </GlassCard>
        )}

        {config.need_approval && !isExpenseAmountApproval && (

          <div className="space-y-4 border-t border-[var(--border-soft)] pt-4">
            <p className="text-xs leading-5 text-[var(--text-soft)]">
              Persetujuan berjalan bertingkat. Setiap jabatan memproses sesuai urutan dari Step 1.
            </p>

            <ApprovalWorkflowSteps
              steps={sequentialSteps}
              roles={roles}
              workflowMode="SEQ"
              onChange={changeWorkflowSteps}
              disabled={isDisabled}
            />

            {hasIncompleteWorkflow && (

              <GlassCard
                mode="soft"
                className="
                  flex
                  items-start
                  gap-3
                  border-[var(--warning)]/20
                  bg-[var(--warning)]/10
                  p-4
                "
              >

                <IconWrapper
                  icon={CircleAlert}
                  variant="warning"
                  size={15}
                  className="
                    h-8
                    w-8
                    shrink-0
                    rounded-lg
                  "
                />


                <div>

                  <p
                    className="
                      text-xs
                      font-bold
                      text-[var(--warning)]
                    "
                  >
                    Workflow belum lengkap
                  </p>


                  <p
                    className="
                      mt-1
                      text-xs
                      leading-5
                      text-[var(--text-soft)]
                    "
                  >
                    Setiap step harus memiliki satu jabatan approval.
                  </p>

                </div>

              </GlassCard>

            )}
          </div>

        )}


        {/* ==============================================================
            SAVE
        ============================================================== */}

        <div
          className="
            flex
            flex-col
            gap-3
            border-t
            border-[var(--border-soft)]
            pt-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <p
            className="
              text-[11px]
              leading-5
              text-[var(--text-soft)]
            "
          >
            Konfigurasi hanya berlaku
            untuk feature ini.
          </p>


          <div
            className="
              flex
              items-center
              justify-between
              gap-2
            "
          >

            {onDelete && !isExpenseAmountApproval ? (
              <ActionButton
                type="button"
                variant="danger"
                size="sm"
                icon={Trash2}
                disabled={isDisabled}
                onClick={onDelete}
              >
                Hapus Approval
              </ActionButton>
            ) : <span />}

            <div className="flex items-center justify-end gap-2">

            {/* ========================================================
                BATAL
            ======================================================== */}

            {onCancel && (

              <ActionButton
                type="button"
                variant="secondary"
                size="sm"
                className="
                  min-w-[100px]
                "
                disabled={
                  isDisabled
                }
                onClick={
                  onCancel
                }
              >
                Batal
              </ActionButton>

            )}


            {/* ========================================================
                SIMPAN
            ======================================================== */}

            <ActionButton
              type="button"
              variant="primary"
              size="sm"
              icon={Save}
              loading={
                saving
              }
              disabled={
                !canSave
              }
              onClick={
                onSave
              }
            >
              Simpan Konfigurasi
            </ActionButton>

            </div>

          </div>

        </div>

      </div>

    </GlassCard>
  );
}


// ======================================================================
// NORMALIZE WORKFLOW STEPS
// ======================================================================

function normalizeWorkflowSteps(
  steps:
    ApprovalFeatureConfig["workflow_steps"],
): ApprovalFeatureConfig["workflow_steps"] {

  return [...steps]
    .sort(
      (
        a,
        b,
      ) =>
        Number(
          a?.step_order ?? 0,
        ) -
        Number(
          b?.step_order ?? 0,
        ),
    )
    .map(
      (
        step,
        index,
      ) => ({

        ...step,

        step_order:
          index + 1,

        role_ids:
          normalizeRoleIds(
            step?.role_ids,
          ),

        description:
          step?.description ??
          null,

      }),
    );
}


function normalizeSequentialSteps(
  steps: ApprovalFeatureConfig["workflow_steps"],
): ApprovalFeatureConfig["workflow_steps"] {
  const ordered = [...steps].sort(
    (a, b) => Number(a?.step_order ?? 0) - Number(b?.step_order ?? 0),
  );

  return ordered.flatMap((step) => {
    const roleIds = normalizeRoleIds(step?.role_ids);

    if (roleIds.length === 0) {
      return [{
        ...step,
        step_order: 0,
        role_ids: [],
        description: step?.description ?? null,
      }];
    }

    return roleIds.map((roleId) => ({
      ...step,
      id: roleIds.length === 1 ? step.id : `${step.id}-${roleId}`,
      step_order: 0,
      role_ids: [roleId],
      description: step?.description ?? null,
    }));
  }).map((step, index) => ({
    ...step,
    step_order: index + 1,
  }));
}


// ======================================================================
// NORMALIZE ROLE IDS
// ======================================================================

function normalizeRoleIds(
  roleIds:
    | string[]
    | undefined,
): string[] {

  if (
    !Array.isArray(
      roleIds,
    )
  ) {
    return [];
  }


  return Array.from(
    new Set(
      roleIds
        .filter(
          (
            roleId,
          ): roleId is string =>
            typeof roleId ===
              "string" &&
            roleId.trim().length >
              0,
        )
        .map(
          (
            roleId,
          ) =>
            roleId.trim(),
        ),
    ),
  );
}



