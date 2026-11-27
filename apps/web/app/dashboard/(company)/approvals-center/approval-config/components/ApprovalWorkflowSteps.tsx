// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\components\ApprovalWorkflowSteps.tsx
// ======================================================================

"use client";

import {
  ArrowDown,
  Workflow,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import IconAction from "@/components/ui/buttons/IconAction";
import GlassCard from "@/components/ui/cards/GlassCard";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import SectionTitle from "@/components/ui/common/SectionTitle";

import ApprovalRoleSelector from "./ApprovalRoleSelector";

import type {
  ApprovalCompanyRole,
  ApprovalWorkflowFormStep,
  ApprovalWorkflowMode,
} from "../types/approval-config.types";


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalWorkflowStepsProps = {
  steps: ApprovalWorkflowFormStep[];
  roles: ApprovalCompanyRole[];
  workflowMode: ApprovalWorkflowMode;
  onChange: (
    steps: ApprovalWorkflowFormStep[],
  ) => void;
  disabled?: boolean;
};


// ======================================================================
// COMPONENT
// ======================================================================

export default function ApprovalWorkflowSteps({
  steps,
  roles,
  workflowMode,
  onChange,
  disabled = false,
}: ApprovalWorkflowStepsProps) {

  // ====================================================================
  // SEQUENTIAL ONLY
  // ====================================================================

  // Company approval selalu menggunakan satu jabatan per step.
  // Step berikutnya hanya aktif setelah step sebelumnya disetujui.

  if (
    workflowMode !== "SEQ"
  ) {
    return null;
  }


  // ====================================================================
  // NORMALIZE
  // ====================================================================

  const normalizedSteps =
    normalizeSteps(
      steps,
    );


  // ====================================================================
  // ADD STEP
  // ====================================================================

  const addStep = () => {

    if (disabled) {
      return;
    }


    const nextOrder =
      normalizedSteps.length + 1;


    const nextStep:
      ApprovalWorkflowFormStep = {

      id:
        `new-${Date.now()}-${nextOrder}`,

      step_order:
        nextOrder,

      role_ids:
        [],

      description:
        null,
    };


    onChange([
      ...normalizedSteps,
      nextStep,
    ]);

  };


  // ====================================================================
  // UPDATE STEP ROLES
  // ====================================================================

  const updateStepRoles = (
    stepId: string,
    roleIds: string[],
  ) => {

    if (disabled) {
      return;
    }


    const normalizedRoleIds =
      normalizeRoleIds(
        roleIds,
      );


    const nextSteps =
      normalizedSteps.map(
        (
          step,
        ): ApprovalWorkflowFormStep => {

          if (
            step.id !==
            stepId
          ) {
            return step;
          }


          return {
            ...step,

            role_ids:
              normalizedRoleIds,
          };

        },
      );


    onChange(
      normalizeSteps(
        nextSteps,
      ),
    );

  };


  // ====================================================================
  // REMOVE STEP
  // ====================================================================

  const removeStep = (
    stepId: string,
  ) => {

    if (disabled) {
      return;
    }


    const nextSteps =
      normalizedSteps.filter(
        (
          step,
        ) =>
          step.id !==
          stepId,
      );


    onChange(
      normalizeSteps(
        nextSteps,
      ),
    );

  };


  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <div
      className="
        space-y-3
      "
    >

      {/* ================================================================
          HEADER
      ================================================================ */}

      <div
        className="
          flex
          items-start
          justify-between
          gap-3
        "
      >

        <SectionTitle
          title="Approval Workflow"
          subtitle="
            Tentukan urutan jabatan yang memproses approval feature ini.
          "
          divider={false}
          className="mb-0"
        />

      </div>


      {/* ================================================================
          EMPTY STATE
      ================================================================ */}

      {normalizedSteps.length === 0 ? (

        <EmptyState
          title="Belum ada workflow step"
          description="
            Tambahkan step pertama dan pilih jabatan yang akan memproses approval.
          "
          icon={
            <IconWrapper
              icon={Workflow}
              variant="primary"
              size={18}
              className="
                h-8
                w-8
                rounded-lg
              "
            />
          }
          action={
            <ActionButton
              type="button"
              onClick={
                addStep
              }
              disabled={
                disabled
              }
              icon={
                Workflow
              }
              size="xs"
            >
              Tambah Step
            </ActionButton>
          }
          variant="dashed"
          className="
            py-2
          "
        />

      ) : (

        <div
          className="
            space-y-2
          "
        >

          {/* ============================================================
              STEPS
          ============================================================ */}

          {normalizedSteps.map(
            (
              step,
              index,
            ) => (

              <div
                key={
                  step.id
                }
                className="
                  relative
                "
              >

                {/* ======================================================
                    STEP CARD
                ====================================================== */}

                <GlassCard
                  mode="soft"
                  className="
                    p-3.5
                  "
                >

                  <div
                    className="
                      flex
                      items-start
                      gap-3
                    "
                  >

                    {/* ==================================================
                        STEP NUMBER
                    ================================================== */}

                    <div
                      className="
                        flex
                        h-8
                        w-8
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        bg-[var(--brand-primary-soft)]
                        text-xs
                        font-bold
                        text-[var(--primary)]
                      "
                    >
                      {
                        step.step_order
                      }
                    </div>


                    {/* ==================================================
                        CONTENT
                    ================================================== */}

                    <div
                      className="
                        min-w-0
                        flex-1
                      "
                    >

                      {/* ================================================
                          STEP HEADER
                      ================================================ */}

                      <div
                        className="
                          mb-2.5
                          flex
                          items-center
                          justify-between
                          gap-3
                        "
                      >

                        <div
                          className="
                            min-w-0
                          "
                        >

                          <p
                            className="
                              text-sm
                              font-bold
                              text-[var(--fg)]
                            "
                          >
                            Step{" "}
                            {
                              step.step_order
                            }
                          </p>


                          <p
                            className="
                              mt-0.5
                              text-xs
                              leading-5
                              text-[var(--text-soft)]
                            "
                          >
                            Satu jabatan memproses pada tahap ini.
                          </p>

                        </div>


                        <IconAction
                          variant="delete"
                          style="ghost"
                          size="sm"
                          disabled={
                            disabled
                          }
                          onClick={() =>
                            removeStep(
                              step.id,
                            )
                          }
                          title="Hapus step"
                        />

                      </div>


                      {/* ================================================
                          ROLE SELECTOR
                      ================================================ */}

                      <ApprovalRoleSelector
                        roles={
                          roles
                        }
                        selectedRoleIds={
                          step.role_ids
                        }
                        onChange={(
                          roleIds: string[],
                        ) =>
                          updateStepRoles(
                            step.id,
                            roleIds,
                          )
                        }
                        disabled={
                          disabled
                        }
                        multiple={false}
                        placeholder="
                          Pilih Jabatan untuk step ini
                        "
                      />

                    </div>

                  </div>

                </GlassCard>


                {/* ======================================================
                    CONNECTOR
                ====================================================== */}

                {index <
                  normalizedSteps.length -
                    1 && (

                  <div
                    className="
                      flex
                      h-5
                      items-center
                      justify-center
                    "
                    aria-hidden="true"
                  >

                    <ArrowDown
                      size={
                        14
                      }
                      className="
                        text-[var(--primary)]
                      "
                    />

                  </div>

                )}

              </div>

            ),
          )}


          {/* ============================================================
              ADD STEP
          ============================================================ */}

          <ActionButton
            type="button"
            fullWidth
            variant="outline"
            size="sm"
            icon={
              Workflow
            }
            disabled={
              disabled
            }
            onClick={
              addStep
            }
          >
            Tambah Workflow Step
          </ActionButton>

        </div>

      )}

    </div>
  );
}


// ======================================================================
// NORMALIZE WORKFLOW STEPS
// ======================================================================

function normalizeSteps(
  steps:
    | ApprovalWorkflowFormStep[]
    | undefined,
): ApprovalWorkflowFormStep[] {

  if (
    !Array.isArray(
      steps,
    )
  ) {
    return [];
  }


  return [...steps]
    .sort(
      (
        a,
        b,
      ) =>
        Number(
          a?.step_order ??
            0,
        ) -
        Number(
          b?.step_order ??
            0,
        ),
    )
    .map(
      (
        step,
        index,
      ): ApprovalWorkflowFormStep => ({

        ...step,

        id:
          String(
            step.id,
          ),

        step_order:
          index + 1,

        role_ids:
          normalizeRoleIds(
            step.role_ids,
          ),

        description:
          step.description ??
          null,

      }),
    );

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
            roleId.trim()
              .length >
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

