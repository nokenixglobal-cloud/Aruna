// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\components\ApprovalScopeCard.tsx
// ======================================================================

"use client";

import {
  Building2,
  Layers3,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconAction from "@/components/ui/buttons/IconAction";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";
import ApprovalFeatureRow from "./ApprovalFeatureRow";
import { getIcon } from "@/constants/icons";

import type {
  ApprovalCompanyScopeGroup,
  ApprovalFeatureAction,
  ApprovalFeatureConfig,
  ApprovalFeatureItem,
} from "../types/approval-config-ui.types";


// ======================================================================
// TYPES
// ======================================================================

export type ApprovalScopeCardProps = {
  group: ApprovalCompanyScopeGroup;
  expanded: boolean;
  onToggle: () => void;
  selectedFeatureId?: string | null;
  draftConfig?: ApprovalFeatureConfig | null;
  configMode?: "add" | "edit" | null;
  onFeatureAction: (
    feature: ApprovalFeatureItem,
    action: ApprovalFeatureAction,
  ) => void;

  onChangeConfig?: (
    config: ApprovalFeatureConfig,
  ) => void;
  onSaveConfig?: () => void;
  onCancelConfig?: () => void;
  disabled?: boolean;
  saving?: boolean;
  deleting?: boolean;
};


// ======================================================================
// COMPONENT
// ======================================================================

export default function ApprovalScopeCard({
  group,
  expanded,
  onToggle,
  selectedFeatureId = null,
  draftConfig = null,
  configMode = null,
  onFeatureAction,
  onChangeConfig,
  onSaveConfig,
  onCancelConfig,
  disabled = false,
  saving = false,
  deleting = false,
}: ApprovalScopeCardProps) {

  // ====================================================================
  // SUMMARY
  // ====================================================================

  const summary =
    getScopeSummary(
      group.features,
    );

  const featureCount = summary.featureCount;
  const configuredCount = summary.configuredCount;
  const activeCount = summary.activeCount;


  // ====================================================================
  // SCOPE ICON
  // ====================================================================

  const scopeIcon = getScopeIcon(group,);

  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <GlassCard
      mode="soft"
      className="
        overflow-hidden
        p-0
      "
    >

      {/* ================================================================
          HEADER
      ================================================================ */}

      <button
        type="button"
        onClick={
          onToggle
        }
        disabled={
          disabled
        }
        aria-expanded={
          expanded
        }
        className="
          group
          flex
          w-full
          items-center
          gap-3
          px-4
          py-3.5
          text-left
          transition-colors
          duration-200
          hover:bg-[var(--card-hover)]
          focus:outline-none
          focus-visible:ring-2
          focus-visible:ring-inset
          focus-visible:ring-[var(--primary)]
          disabled:cursor-not-allowed
          disabled:opacity-60
        "
      >

        {/* ============================================================
            CHEVRON
        ============================================================ */}

        <IconAction
          variant={
            expanded
              ? "chevron-down"
              : "chevron-right"
          }
          size="sm"
          interactive={false}
          className="
            shrink-0
          "
        />


        {/* ============================================================
            SCOPE ICON
        ============================================================ */}

        <IconWrapper
          icon={
            scopeIcon
          }
          variant="primary"
          size={16}
          className="
            h-9
            w-9
            shrink-0
            rounded-xl
          "
        />


        {/* ============================================================
            TITLE
        ============================================================ */}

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

            <p
              className="
                min-w-0
                truncate
                text-sm
                font-bold
                text-[var(--fg)]
              "
              title={group.label}
            >
              {group.label}
            </p>

            <StatusPill
              color="blue"
              label={
                `${featureCount} Features/Module`
              }
              size="xs"
              variant="soft"
            />

          </div>


          {/* ==========================================================
              DESCRIPTION
          ========================================================== */}

          {group.description && (

            <p
              className="
                mt-0.5
                min-w-0
                truncate
                text-[10px]
                leading-4
                text-[var(--text-soft)]
              "
              title={group.description}
            >
              {group.description}
            </p>
          )}
        </div>


        {/* ============================================================
            SUMMARY
        ============================================================ */}

        <div
          className="
            hidden
            shrink-0
            items-center
            gap-2
            sm:flex
          "
        >

          {activeCount > 0 && (
            <StatusPill
              status="active"
              label={
                `${activeCount} aktif`
              }
              size="xs"
              variant="soft"
            />
          )}


          {configuredCount > 0 && (

            <StatusPill
              status="published"
              label={
                `${configuredCount} configured`
              }
              size="xs"
              variant="soft"
            />
          )}
        </div>
      </button>


      {/* ================================================================
          FEATURE LIST
      ================================================================ */}

      {expanded && (
        <div
          className="
            border-t
            border-[var(--border-soft)]
            bg-[var(--card)]
          "
        >
          {featureCount === 0 ? (
            <div
              className="
                px-4
                py-4
                text-center
                text-xs
                text-[var(--text-soft)]
              "
            >
              Belum ada feature/module.
            </div>

          ) : (
            <div
              className="
                border-l
                border-[var(--border-soft)]
                pl-8
                sm:pl-10
              "
            >

              {group.features.map(
                (
                  feature,
                ) => {

                  // ----------------------------------------------------
                  // SELECTED
                  // ----------------------------------------------------

                  const isSelected =
                    selectedFeatureId ===
                    feature.id;

                  // ----------------------------------------------------
                  // CONFIG
                  //
                  // Feature yang selected memakai draft.
                  // Feature lain memakai config aslinya.
                  // ----------------------------------------------------

                  const rowConfig =
                    isSelected &&
                    draftConfig
                      ? draftConfig
                      : feature.config;

                  // ----------------------------------------------------
                  // EDITING
                  // ----------------------------------------------------

                  const rowEditing =
                    isSelected &&
                    configMode !== null;


                  return (
                    <ApprovalFeatureRow
                      key={feature.id}
                      feature={feature}
                      roles={group.roles}
                      config={rowConfig}
                      selectedFeatureId={selectedFeatureId}
                      draftConfig={draftConfig}
                      configMode={configMode}
                      expanded={isSelected}
                      editing={rowEditing}
                      saving={isSelected && saving}
                      disabled={
                        disabled ||
                        (
                          isSelected &&
                          (
                            saving ||
                            deleting
                          )
                        )
                      }

                      // ==================================================
                      // ACTION
                      //
                      // Wajib diteruskan utuh ke recursive child.
                      // Child akan mengirim instance feature miliknya
                      // sendiri.
                      // ==================================================

                      onFeatureAction={onFeatureAction}

                      // ==================================================
                      // CONFIG CALLBACK
                      //
                      // JANGAN menggunakan isSelected di sini.
                      //
                      // Recursive child membutuhkan callback yang sama.
                      // Child sendiri menentukan apakah dirinya selected.
                      // ==================================================
                      onChangeConfig={onChangeConfig}
                      onSaveConfig={onSaveConfig}
                      onCancelConfig={onCancelConfig}
                    />
                  );
                },
              )}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
}


// ======================================================================
// SCOPE ICON
// ======================================================================

function getScopeIcon(
  group: ApprovalCompanyScopeGroup,
) {

  if (
    group.icon
  ) {

    return (
      getIcon(
        group.icon,
      ) ??
      (
        group.type === "COMPANY"
          ? Building2
          : Layers3
      )
    );
  }


  return (
    group.type === "COMPANY"
      ? Building2
      : Layers3
  );
}


// ======================================================================
// SCOPE SUMMARY
// ======================================================================

function getScopeSummary(
  features: ApprovalFeatureItem[],
): {
  featureCount: number;

  configuredCount: number;

  activeCount: number;
} {

  let featureCount =
    0;

  let configuredCount =
    0;

  let activeCount =
    0;

  const visit =
    (
      items: ApprovalFeatureItem[],
    ) => {

      for (
        const feature of items
      ) {

        featureCount +=
          1;

        if (
          feature.configured
        ) {
          configuredCount +=
            1;
        }


        if (
          feature.need_approval
        ) {
          activeCount +=
            1;
        }

        if (
          Array.isArray(
            feature.children,
          ) &&
          feature.children.length > 0
        ) {

          visit(
            feature.children,
          );

        }

      }
    };


  visit(
    Array.isArray(
      features,
    )
      ? features
      : [],
  );


  return {
    featureCount,

    configuredCount,

    activeCount,
  };
}

