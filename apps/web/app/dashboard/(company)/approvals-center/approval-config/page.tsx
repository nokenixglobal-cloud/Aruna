// ======================================================================
// apps\web\app\dashboard\(company)\approvals-center\approval-config\page.tsx
// ======================================================================

"use client";

import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Layers3,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import PageHeader from "@/components/ui/common/PageHeader";
import StatusPill from "@/components/ui/common/StatusPill";

import ApprovalScopeCard from "./components/ApprovalScopeCard";
import useApprovalConfig from "./hooks/useApprovalConfig";

import type {
  ApprovalCompanyScopeGroup,
  ApprovalFeatureAction,
  ApprovalFeatureConfig,
  ApprovalFeatureItem,
} from "./types/approval-config-ui.types";


// ======================================================================
// PAGE
// ======================================================================

export default function ApprovalConfigPage() {

  // ====================================================================
  // DATA
  // ====================================================================

  const {
    companyName,
    approvalAddonActive,
    configs,
    groups,
    loading,
    rolesLoading,
    saving,
    deleting,
    error,
    roleError,
    success,
    refresh,
    save,
    remove,
    clearError,
  } = useApprovalConfig();


  // ====================================================================
  // UI STATE
  // ====================================================================

  const [
    expandedScopeIds,
    setExpandedScopeIds,
  ] = useState<string[]>([]);

  const [
    selectedFeature,
    setSelectedFeature,
  ] = useState<{
    scopeId: string;
    featureId: string;
  } | null>(null);

  const [
    configMode,
    setConfigMode,
  ] = useState<"add" | "edit" | null>(null);

  const [
    draftConfig,
    setDraftConfig,
  ] = useState<ApprovalFeatureConfig | null>(
    null,
  );

  const [
    deletingFeatureId,
    setDeletingFeatureId,
  ] = useState<string | null>(null);


  // ====================================================================
  // DEFAULT SCOPE
  //
  // Jika hanya ada satu card, otomatis dibuka.
  // ====================================================================

  useEffect(() => {
    if (groups.length !== 1) {
      return;
    }

    const onlyGroup = groups[0];

    if (!onlyGroup) {
      return;
    }

    setExpandedScopeIds([onlyGroup.id]);
  }, [groups]);


  // ====================================================================
  // SUMMARY
  //
  // Recursive supaya child / grandchild ikut dihitung.
  // ====================================================================

  const summary = useMemo(
    () => buildSummary(groups),
    [groups],
  );


  // ====================================================================
  // SPLIT GROUPS
  // ====================================================================

  const companyGroups = useMemo(
    () =>
      groups.filter(
        (group) =>
          group.type === "COMPANY",
      ),
    [groups],
  );

  const unitGroups = useMemo(
    () =>
      groups.filter(
        (group) =>
          group.type === "UNIT",
      ),
    [groups],
  );


  // ====================================================================
  // CLOSE FEATURE
  // ====================================================================

  const closeFeature = useCallback(() => {
    setSelectedFeature(null);
    setConfigMode(null);
    setDraftConfig(null);
  }, []);


  // ====================================================================
  // TOGGLE SCOPE
  // ====================================================================

  const toggleScope = useCallback(
    (groupId: string) => {
      const isExpanded =
        expandedScopeIds.includes(groupId);

      setExpandedScopeIds(
        isExpanded
          ? []
          : [groupId],
      );

      if (
        isExpanded ||
        selectedFeature?.scopeId !== groupId
      ) {
        closeFeature();
      }
    },
    [
      closeFeature,
      expandedScopeIds,
      selectedFeature,
    ],
  );


  // ====================================================================
  // ENSURE SCOPE EXPANDED
  // ====================================================================

  const ensureScopeExpanded = useCallback(
    (scopeId: string) => {
      setExpandedScopeIds([scopeId]);
    },
    [],
  );


  // ====================================================================
  // BUILD FEATURE CONFIG
  // ====================================================================

  const buildFeatureConfig = useCallback(
    (
      feature: ApprovalFeatureItem,
    ): ApprovalFeatureConfig => {

      // --------------------------------------------------------------
      // EXISTING CONFIG
      // --------------------------------------------------------------

      if (feature.config) {
        return {
          ...feature.config,

          workflow_mode:
            "SEQ",

          workflow_steps:
            normalizeSequentialWorkflowSteps(
              feature.config.workflow_steps,
            ),
        };
      }


      // --------------------------------------------------------------
      // NEW CONFIG
      // --------------------------------------------------------------

      return {
        menu_id:
          String(feature.menu_id),

        menu_label:
          String(feature.label ?? ""),

        menu_key:
          feature.key ?? null,

        menu_route:
          feature.raw?.menu?.route ?? null,

        parent_id:
          feature.parent_id ?? null,

        parent_label:
          feature.parent_label ?? null,

        level:
          feature.level ?? undefined,

        icon:
          feature.icon ??
          feature.raw?.menu?.icon ??
          null,

        description:
          feature.description ??
          feature.raw?.menu?.description ??
          null,

        is_base_menu:
          feature.is_base_menu ??
          feature.raw?.menu?.is_base_menu ??
          false,

        need_approval: false,

        workflow_mode:
          feature.workflow_mode ?? "SEQ",

        workflow_steps: [],

        configured: false,
      };
    },
    [],
  );


  // ====================================================================
  // HANDLE DELETE
  // ====================================================================

  const handleDelete = useCallback(
    async (
      feature: ApprovalFeatureItem,
    ) => {

      try {
        const deleted =
          await remove(feature);

        if (deleted) {
          closeFeature();
        }
      } finally {
        setDeletingFeatureId(null);
      }
    },
    [
      closeFeature,
      remove,
    ],
  );


  // ====================================================================
  // FEATURE ACTION
  //
  // IMPORTANT:
  //
  // feature.id berasal dari feature yang diklik.
  //
  // Jadi child / grandchild tetap mempunyai ID sendiri.
  // Tidak boleh menggunakan parent ID.
  // ====================================================================

  const handleFeatureAction = useCallback(
    (
      group: ApprovalCompanyScopeGroup,
      feature: ApprovalFeatureItem,
      action: ApprovalFeatureAction,
    ) => {

      if (saving || deleting) {
        return;
      }

      ensureScopeExpanded(group.id);


      // --------------------------------------------------------------
      // DELETE
      // --------------------------------------------------------------

      if (action === "delete") {

        if (!feature.configured) {
          return;
        }

        setDeletingFeatureId(
          feature.id,
        );

        setSelectedFeature(null);
        setConfigMode(null);
        setDraftConfig(null);

        void handleDelete(feature);

        return;
      }


      // --------------------------------------------------------------
      // ADD / EDIT
      // --------------------------------------------------------------

      setSelectedFeature({
        scopeId: group.id,
        featureId: feature.id,
      });

      setConfigMode(
        action === "add"
          ? "add"
          : "edit",
      );

      setDraftConfig(
        buildFeatureConfig(feature),
      );
    },
    [
      buildFeatureConfig,
      deleting,
      ensureScopeExpanded,
      handleDelete,
      saving,
    ],
  );


  // ====================================================================
  // CHANGE CONFIG
  // ====================================================================

  const handleChangeConfig = useCallback(
    (
      config: ApprovalFeatureConfig,
    ) => {

      if (saving || deleting) {
        return;
      }

      setDraftConfig(config);
    },
    [
      deleting,
      saving,
    ],
  );


  // ====================================================================
  // SAVE CONFIG
  // ====================================================================

  const handleSaveConfig = useCallback(
    async () => {

      if (
        !draftConfig ||
        saving ||
        deleting
      ) {
        return;
      }

      const saved =
        await save({
          ...draftConfig,
          workflow_mode: "SEQ",
          workflow_steps: normalizeSequentialWorkflowSteps(
            draftConfig.workflow_steps,
          ),
        });

      if (saved) {
        closeFeature();
      }
    },
    [
      closeFeature,
      deleting,
      draftConfig,
      save,
      saving,
    ],
  );


  // ====================================================================
  // CANCEL CONFIG
  // ====================================================================

  const handleCancelConfig = useCallback(
    () => {

      if (saving || deleting) {
        return;
      }

      closeFeature();
    },
    [
      closeFeature,
      deleting,
      saving,
    ],
  );


  // ====================================================================
  // REFRESH
  // ====================================================================

  const handleRefresh = useCallback(
    async () => {

      if (
        loading ||
        saving ||
        deleting
      ) {
        return;
      }

      closeFeature();

      await refresh();
    },
    [
      closeFeature,
      deleting,
      loading,
      refresh,
      saving,
    ],
  );


  // ====================================================================
  // SELECTED FEATURE
  // ====================================================================

  const selectedFeatureId =
    selectedFeature?.featureId ?? null;

  if (approvalAddonActive === false && !loading) {
    return (
      <div className="mt-6 space-y-5 pb-8">
        <PageHeader
          title="Approval Configuration"
          subtitle={companyName
            ? `Pengaturan approval untuk ${companyName}.`
            : "Pengaturan alur persetujuan perusahaan."}
          icon={ShieldCheck}
          actions={(
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              icon={RefreshCw}
              loading={loading}
              disabled={loading || saving || deleting}
              onClick={handleRefresh}
            >
              Refresh
            </ActionButton>
          )}
        />
        <GlassCard mode="soft" className="flex items-start gap-4 border border-amber-500/20 bg-amber-500/5 p-5 sm:p-6">
          <IconWrapper icon={LockKeyhole} variant="warning" size={20} className="h-11 w-11 shrink-0 rounded-2xl" />
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--fg)]">Pengaturan approval terkunci</h2>
            <p className="mt-1 text-sm leading-6 text-[var(--text-soft)]">
              Add-on Approval sedang nonaktif. Transaksi baru diproses langsung tanpa approval. Konfigurasi workflow yang sudah tersimpan tetap aman dan akan digunakan kembali setelah Add-on diaktifkan.
            </p>
            <p className="mt-2 text-xs leading-5 text-[var(--text-soft)]">
              Pengajuan yang sudah menunggu tetap dapat ditinjau melalui menu Workflow.
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }


  // ====================================================================
  // RENDER
  // ====================================================================

  return (
    <div
      className="
        mt-6
        space-y-5
        pb-8
      "
    >

      {/* ================================================================
          HEADER
      ================================================================ */}

      <PageHeader
        title="Approval Configuration"
        subtitle={
          companyName
            ? `Kelola dan atur alur persetujuan untuk seluruh proses bisnis ${companyName}.`
            : "Kelola dan atur alur persetujuan untuk company dan unit usaha."
        }
        icon={ShieldCheck}
        actions={
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            icon={RefreshCw}
            loading={loading}
            disabled={
              loading ||
              saving ||
              deleting
            }
            onClick={handleRefresh}
          >
            Refresh
          </ActionButton>
        }
      />


      {/* ================================================================
          ERROR
      ================================================================ */}

      {(error || roleError) && (
        <GlassCard
          mode="soft"
          className="
            flex
            items-start
            gap-3
            border-[var(--danger)]/20
            bg-[var(--danger)]/5
            p-4
          "
        >
          <IconWrapper
            icon={AlertCircle}
            variant="danger"
            size={16}
            className="
              h-9
              w-9
              shrink-0
              rounded-xl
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
                text-[var(--fg)]
              "
            >
              Konfigurasi tidak dapat dimuat
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              {error ?? roleError}
            </p>
          </div>

          <ActionButton
            type="button"
            variant="ghost"
            size="xs"
            onClick={clearError}
          >
            Tutup
          </ActionButton>
        </GlassCard>
      )}


      {/* ================================================================
          SUCCESS
      ================================================================ */}

      {success && (
        <GlassCard
          mode="soft"
          className="
            flex
            items-center
            gap-3
            border-[var(--success)]/20
            bg-[var(--success)]/5
            p-4
          "
        >
          <IconWrapper
            icon={CheckCircle2}
            variant="success"
            size={16}
            className="
              h-9
              w-9
              shrink-0
              rounded-xl
            "
          />

          <div>
            <p
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              Konfigurasi berhasil disimpan
            </p>

            <p
              className="
                mt-0.5
                text-xs
                text-[var(--text-soft)]
              "
            >
              Perubahan approval sudah diperbarui.
            </p>
          </div>
        </GlassCard>
      )}


      {/* ================================================================
          KPI
      ================================================================ */}

      <div
        className="
          grid
          gap-3
          sm:grid-cols-2
          xl:grid-cols-4
        "
      >
        <SummaryCard
          icon={Layers3}
          label="Total Features"
          value={summary.totalFeatures}
          accent="blue"
        />

        <SummaryCard
          icon={CheckCircle2}
          label="Configured"
          value={summary.configuredFeatures}
          tone="success"
        />

        <SummaryCard
          icon={ShieldCheck}
          label="Approval Aktif"
          value={summary.activeFeatures}
          accent="indigo"
        />

        <SummaryCard
          icon={Building2}
          label="Scope"
          value={summary.scopeCount}
          accent="orange"
        />
      </div>


      {/* ================================================================
          CONTENT
      ================================================================ */}

      {loading ? (
        <LoadingState />
      ) : groups.length === 0 ? (
        <EmptyState
          title="Belum ada konfigurasi approval"
          description={
            configs.length === 0
              ? "Tidak ada menu atau feature yang tersedia untuk dikonfigurasi approval."
              : "Belum ada scope yang dapat ditampilkan."
          }
          icon={
            <IconWrapper
              icon={ShieldCheck}
              variant="primary"
              size={26}
              className="
                h-12
                w-12
                rounded-2xl
              "
            />
          }
          action={
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              icon={RefreshCw}
              loading={loading}
              disabled={
                loading ||
                saving ||
                deleting
              }
              onClick={handleRefresh}
            >
              Muat Ulang
            </ActionButton>
          }
          variant="dashed"
        />
      ) : (
        <div className="space-y-8">

          {/* ============================================================
              ROLE STATUS
          ============================================================ */}

          {rolesLoading && (
            <GlassCard
              mode="soft"
              className="
                flex
                items-center
                gap-3
                p-3.5
              "
            >
              <RefreshCw
                size={15}
                className="
                  animate-spin
                  text-[var(--primary)]
                "
                aria-hidden="true"
              />

              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Memuat role company...
              </p>
            </GlassCard>
          )}


          {/* ============================================================
              COMPANY
          ============================================================ */}

          {companyGroups.length > 0 && (
            <ScopeSection
              type="COMPANY"
              companyName={companyName}
              groups={companyGroups}
              expandedScopeIds={expandedScopeIds}
              selectedFeature={selectedFeature}
              selectedFeatureId={selectedFeatureId}
              draftConfig={draftConfig}
              configMode={configMode}
              saving={saving}
              deleting={deleting}
              rolesLoading={rolesLoading}
              deletingFeatureId={deletingFeatureId}
              onToggle={toggleScope}
              onFeatureAction={
                handleFeatureAction
              }
              onChangeConfig={
                handleChangeConfig
              }
              onSaveConfig={
                handleSaveConfig
              }
              onCancelConfig={
                handleCancelConfig
              }
            />
          )}


          {/* ============================================================
              UNIT USAHA
          ============================================================ */}

          {unitGroups.length > 0 && (
            <ScopeSection
              type="UNIT"
              companyName={companyName}
              groups={unitGroups}
              expandedScopeIds={expandedScopeIds}
              selectedFeature={selectedFeature}
              selectedFeatureId={selectedFeatureId}
              draftConfig={draftConfig}
              configMode={configMode}
              saving={saving}
              deleting={deleting}
              rolesLoading={rolesLoading}
              deletingFeatureId={deletingFeatureId}
              onToggle={toggleScope}
              onFeatureAction={
                handleFeatureAction
              }
              onChangeConfig={
                handleChangeConfig
              }
              onSaveConfig={
                handleSaveConfig
              }
              onCancelConfig={
                handleCancelConfig
              }
            />
          )}
        </div>
      )}
    </div>
  );
}


// ======================================================================
// SCOPE SECTION
// ======================================================================

function ScopeSection({
  type,
  companyName,
  groups,
  expandedScopeIds,
  selectedFeature,
  selectedFeatureId,
  draftConfig,
  configMode,
  saving,
  deleting,
  rolesLoading,
  deletingFeatureId,
  onToggle,
  onFeatureAction,
  onChangeConfig,
  onSaveConfig,
  onCancelConfig,
}: {
  type: "COMPANY" | "UNIT";

  companyName: string | null;

  groups: ApprovalCompanyScopeGroup[];

  expandedScopeIds: string[];

  selectedFeature: {
    scopeId: string;
    featureId: string;
  } | null;

  selectedFeatureId: string | null;

  draftConfig: ApprovalFeatureConfig | null;

  configMode: "add" | "edit" | null;

  saving: boolean;

  deleting: boolean;

  rolesLoading: boolean;

  deletingFeatureId: string | null;

  onToggle: (groupId: string) => void;

  onFeatureAction: (
    group: ApprovalCompanyScopeGroup,
    feature: ApprovalFeatureItem,
    action: ApprovalFeatureAction,
  ) => void;

  onChangeConfig: (
    config: ApprovalFeatureConfig,
  ) => void;

  onSaveConfig: () => void;

  onCancelConfig: () => void;
}) {

  const isCompany =
    type === "COMPANY";

  const sectionDisabled =
    saving ||
    deleting ||
    rolesLoading;


  return (
    <section className="space-y-3">

      {/* ================================================================
          SECTION HEADER
      ================================================================ */}

      <div
        className="
          flex
          items-start
          gap-3
          px-1
        "
      >
        <IconWrapper
          icon={
            isCompany
              ? Building2
              : Layers3
          }
          variant={
            isCompany
              ? "primary"
              : "warning"
          }
          size={17}
          className="
            mt-0.5
            h-10
            w-10
            shrink-0
            rounded-xl
          "
        />

        <div
          className="
            min-w-0
            flex-1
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
            <h2
              className="
                text-sm
                font-bold
                text-[var(--fg)]
              "
            >
              {
                isCompany
                  ? "Approval Company"
                  : "Approval Unit Usaha"
              }
            </h2>

            <StatusPill
              color={
                isCompany
                  ? "blue"
                  : "orange"
              }
              label={
                isCompany
                  ? "COMPANY"
                  : `${groups.length} UNIT`
              }
              size="xs"
              variant="soft"
            />
          </div>

          <p
            className="
              mt-1
              text-xs
              font-medium
              text-[var(--fg)]
            "
          >
            {companyName
              ? `${companyName} · ${
                  isCompany
                    ? "konfigurasi approval tingkat perusahaan"
                    : "konfigurasi approval berdasarkan unit usaha"
                }`
              : isCompany
                ? "Konfigurasi approval tingkat perusahaan"
                : "Konfigurasi approval berdasarkan unit usaha"}
          </p>

          <p
            className="
              mt-1
              max-w-3xl
              text-xs
              leading-5
              text-[var(--text-soft)]
            "
          >
            {isCompany
              ? "Setiap card mewakili satu kelompok menu utama perusahaan beserta feature, termasuk shared menu yang tersedia untuk kebutuhan tertentu."
              : "Setiap card mewakili satu unit usaha beserta menu dan feature yang tersedia pada unit tersebut."}
          </p>
        </div>
      </div>


      {/* ================================================================
          DIVIDER
      ================================================================ */}

      <div
        className="
          h-px
          bg-[var(--border-soft)]
        "
      />


      {/* ================================================================
          GROUP CARDS
      ================================================================ */}

      <div
        className="
          space-y-3
        "
      >
        {groups.map(
          (group) => {

            const groupSelected =
              selectedFeature?.scopeId ===
              group.id;

            return (
              <ApprovalScopeCard
                key={group.id}

                group={group}

                expanded={
                  expandedScopeIds.includes(
                    group.id,
                  )
                }

                onToggle={() =>
                  onToggle(group.id)
                }

                selectedFeatureId={
                  groupSelected
                    ? selectedFeatureId
                    : null
                }

                draftConfig={
                  groupSelected
                    ? draftConfig
                    : null
                }

                configMode={
                  groupSelected
                    ? configMode
                    : null
                }

                onFeatureAction={(
                  feature,
                  action,
                ) =>
                  onFeatureAction(
                    group,
                    feature,
                    action,
                  )
                }

                onChangeConfig={
                  groupSelected
                    ? onChangeConfig
                    : undefined
                }

                onSaveConfig={
                  groupSelected
                    ? onSaveConfig
                    : undefined
                }

                onCancelConfig={
                  groupSelected
                    ? onCancelConfig
                    : undefined
                }

                disabled={
                  sectionDisabled ||
                  Boolean(
                    deletingFeatureId,
                  )
                }
              />
            );
          },
        )}
      </div>
    </section>
  );
}


// ======================================================================
// SUMMARY
//
// Recursive.
//
// Contoh:
//
// Level 2
//   └── Level 3
//       └── Level 4
//
// Semuanya dihitung.
// ======================================================================

function buildSummary(
  groups: ApprovalCompanyScopeGroup[],
) {

  let totalFeatures = 0;
  let configuredFeatures = 0;
  let activeFeatures = 0;


  const visit = (
    features: ApprovalFeatureItem[],
  ) => {

    for (const feature of features) {
      totalFeatures += 1;

      if (feature.configured) {
        configuredFeatures += 1;
      }

      if (feature.need_approval) {
        activeFeatures += 1;
      }

      if (
        Array.isArray(feature.children) &&
        feature.children.length > 0
      ) {
        visit(feature.children);
      }
    }
  };


  for (const group of groups) {
    visit(
      Array.isArray(group.features)
        ? group.features
        : [],
    );
  }


  return {
    totalFeatures,
    configuredFeatures,
    activeFeatures,
    scopeCount: groups.length,
  };
}


// ======================================================================
// NORMALIZE ROLE IDS
// ======================================================================

function normalizeRoleIds(
  roleIds: string[] | undefined,
): string[] {

  if (!Array.isArray(roleIds)) {
    return [];
  }

  return Array.from(
    new Set(
      roleIds
        .filter(
          (
            roleId,
          ): roleId is string =>
            typeof roleId === "string" &&
            roleId.trim().length > 0,
        )
        .map(
          (roleId) =>
            roleId.trim(),
        ),
    ),
  );
}


function normalizeSequentialWorkflowSteps(
  steps: ApprovalFeatureConfig["workflow_steps"],
): ApprovalFeatureConfig["workflow_steps"] {
  const orderedSteps = [...steps].sort(
    (a, b) => Number(a?.step_order ?? 0) - Number(b?.step_order ?? 0),
  );

  return orderedSteps
    .flatMap((step) => {
      const roleIds = normalizeRoleIds(step?.role_ids);

      if (roleIds.length === 0) {
        return [{ ...step, role_ids: [] }];
      }

      return roleIds.map((roleId) => ({
        ...step,
        id: roleIds.length === 1 ? step.id : `${step.id}-${roleId}`,
        role_ids: [roleId],
      }));
    })
    .map((step, index) => ({
      ...step,
      step_order: index + 1,
    }));
}


// ======================================================================
// LOADING STATE
// ======================================================================

function LoadingState() {

  return (
    <div className="space-y-3">
      {[1, 2, 3].map(
        (item) => (
          <GlassCard
            key={item}
            mode="soft"
            className="
              animate-pulse
              p-5
            "
          >
            <div
              className="
                flex
                items-center
                gap-3
              "
            >
              <div
                className="
                  h-9
                  w-9
                  shrink-0
                  rounded-xl
                  bg-[var(--border-soft)]
                "
              />

              <div
                className="
                  min-w-0
                  flex-1
                  space-y-2
                "
              >
                <div
                  className="
                    h-4
                    w-1/3
                    rounded
                    bg-[var(--border-soft)]
                  "
                />

                <div
                  className="
                    h-3
                    w-1/5
                    rounded
                    bg-[var(--border-soft)]
                  "
                />
              </div>

              <div
                className="
                  h-6
                  w-20
                  shrink-0
                  rounded-full
                  bg-[var(--border-soft)]
                "
              />
            </div>
          </GlassCard>
        ),
      )}
    </div>
  );
}

