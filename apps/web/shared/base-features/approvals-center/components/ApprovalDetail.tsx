// ============================================================
// apps\web\shared\base-features\approvals-center\components\ApprovalDetail.tsx
// ============================================================

"use client";

import type { ReactNode } from "react";

import {
  CheckCircle2,
  Clock3,
  FileCheck2,
  Layers3,
  ShieldCheck,
  UserCheck,
  UserRound,
  XCircle,
} from "lucide-react";

import ActionButton from "@/components/ui/buttons/ActionButton";
import ActionBar from "@/components/ui/common/ActionBar";
import KeyValueRow from "@/components/ui/common/KeyValueRow";
import SectionTitle from "@/components/ui/common/SectionTitle";
import StatusPill from "@/components/ui/common/StatusPill";
import GlassCard from "@/components/ui/cards/GlassCard";
import SummaryCard from "@/components/ui/cards/SummaryCard";
import StickyActionCard from "@/components/ui/cards/StickyActionCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import type {
  ApprovalRequestDetail,
  ApprovalRequestStepDetail,
} from "../types/approval.types";

import {
  getApprovalEntityLabel,
  getApprovalWorkflowLabel,
} from "../utils/approval.constants";

import ApprovalStatus from "./ApprovalStatus";
import BudgetApprovalDetail from "./BudgetApprovalDetail";
import JabatanApprovalDetail from "./JabatanApprovalDetail";
import StrukturApprovalDetail from "./StrukturApprovalDetail";

// ============================================================
// PROPS
// ============================================================

interface Props {
  request:
    | ApprovalRequestDetail
    | null;

  actionNote: string;

  onActionNoteChange: (
    value: string,
  ) => void;

  processing: boolean;

  onApprove: () => void;

  onReject: () => void;

  children?: ReactNode;
}

// ============================================================
// DATE
// ============================================================

function formatDate(
  value?: string | null,
) {
  if (!value) {
    return "-";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return "-";
  }

  return date.toLocaleString(
    "id-ID",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  );
}

// ============================================================
// STEP ICON
// ============================================================

function getStepIcon(
  step: ApprovalRequestStepDetail,
  active: boolean,
) {
  switch (step.status) {
    case "APPROVED":
      return CheckCircle2;

    case "REJECTED":
      return XCircle;

    case "SKIPPED":
      return CheckCircle2;

    case "PENDING":
    default:
      return active
        ? UserCheck
        : Clock3;
  }
}

// ============================================================
// STEP TONE
// ============================================================

function getStepTone(
  step: ApprovalRequestStepDetail,
  active: boolean,
) {
  switch (step.status) {
    case "APPROVED":
      return "success" as const;

    case "REJECTED":
      return "danger" as const;

    case "SKIPPED":
      return "warning" as const;

    case "PENDING":
    default:
      return active
        ? "primary"
        : "warning";
  }
}

// ============================================================
// WORKFLOW STEP
// ============================================================

function WorkflowStep({
  step,
  active,
}: {
  step: ApprovalRequestStepDetail;

  active: boolean;
}) {
  const StepIcon =
    getStepIcon(
      step,
      active,
    );

  const tone =
    getStepTone(
      step,
      active,
    );

  return (
    <div
      className={`
        relative
        rounded-2xl
        border
        p-4
        transition-all
        duration-200
        ${
          active
            ? "border-[var(--brand-primary)]/30 bg-[var(--brand-primary-soft)]/60 shadow-sm"
            : "border-[var(--border-soft)] bg-[var(--bg)] hover:border-[var(--brand-primary)]/20"
        }
      `}
    >
      <div
        className="
          flex
          items-start
          gap-3
        "
      >
        <IconWrapper
          icon={StepIcon}
          variant={tone}
          size={16}
          className="
            h-10
            w-10
            shrink-0
            rounded-xl
          "
        />

        <div className="min-w-0 flex-1">
          <div
            className="
              flex
              flex-wrap
              items-center
              gap-2
            "
          >
            <span
              className="
                text-xs
                font-bold
                text-[var(--fg)]
              "
            >
              Step {step.step_order}
            </span>

            {step.role_name && (
              <span
                className="
                  truncate
                  text-xs
                  font-semibold
                  text-[var(--text-soft)]
                "
              >
                {step.role_name}
              </span>
            )}

            {active && (
              <span
                className="
                  rounded-full
                  bg-[var(--brand-primary)]
                  px-2
                  py-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.1em]
                  text-white
                "
              >
                Aktif
              </span>
            )}
          </div>

          {step.role_description && (
            <p
              className="
                mt-1
                text-[10px]
                leading-5
                text-[var(--text-soft)]
              "
            >
              {step.role_description}
            </p>
          )}

          <div
            className="
              mt-3
              grid
              gap-2
              sm:grid-cols-2
            "
          >
            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--bg)]
                px-3
                py-2
              "
            >
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Status
              </p>

              <div className="mt-1">
                <StatusPill
                  status={
                    step.status.toLowerCase()
                  }
                  size="xs"
                  variant="soft"
                />
              </div>
            </div>

            <div
              className="
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--bg)]
                px-3
                py-2
              "
            >
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Diproses Oleh
              </p>

              <p
                className="
                  mt-1
                  truncate
                  text-[11px]
                  font-semibold
                  text-[var(--fg)]
                "
              >
                {step.acted_by ||
                  "-"}
              </p>
            </div>
          </div>

          {step.note && (
            <div
              className="
                mt-3
                rounded-xl
                border
                border-[var(--border-soft)]
                bg-[var(--surface-soft)]
                px-3
                py-2.5
              "
            >
              <p
                className="
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.12em]
                  text-[var(--text-soft)]
                "
              >
                Catatan
              </p>

              <p
                className="
                  mt-1
                  text-xs
                  leading-5
                  text-[var(--fg)]
                "
              >
                {step.note}
              </p>
            </div>
          )}

          {step.acted_at && (
            <p
              className="
                mt-2
                text-[10px]
                text-[var(--text-soft)]
              "
            >
              Diproses{" "}
              {formatDate(
                step.acted_at,
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalDetail({
  request,
  actionNote,
  onActionNoteChange,
  processing,
  onApprove,
  onReject,
  children,
}: Props) {
  if (!request) {
    return null;
  }

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const entityLabel =
    request.menu_label ||
    getApprovalEntityLabel(
      request.entity_type,
    );
  const requestTitle = request.request_title?.trim() || entityLabel;

  const workflowLabel =
    getApprovalWorkflowLabel(
      request.workflow_mode,
    );

  const isPending =
    request.status ===
    "PENDING";

  const currentStep =
    request.current_step;

  const sortedSteps =
    request.steps
      .slice()
      .sort(
        (a, b) =>
          a.step_order -
          b.step_order,
      );

  const approvedSteps =
    sortedSteps.filter(
      (step) =>
        step.status ===
        "APPROVED",
    ).length;

  const totalSteps =
    sortedSteps.length;
  const statusLabel = {
    PENDING: "Menunggu",
    APPROVED: "Disetujui",
    REJECTED: "Ditolak",
    CANCELLED: "Dibatalkan",
  }[request.status];

  const normalizedMenuRoute =
    request.menu_route?.replace(/\/+$/, "").toLowerCase() ?? "";
  const isBudgetRequest =
    normalizedMenuRoute.endsWith("/keuangan/anggaran") ||
    entityLabel.toLowerCase().includes("anggaran");
  // Jabatan and Struktur share the parent menu "Jabatan & Struktur" in
  // Approval Config. Use the engine's resolved entity_type to select the
  // correct business detail; keep child-route checks for older requests.
  const isJabatanRequest =
    request.entity_type === "jabatan" ||
    normalizedMenuRoute.endsWith("/hr-payroll/jabatan-struktur/jabatan");
  const isStrukturRequest =
    request.entity_type === "struktur_posisi" ||
    normalizedMenuRoute.endsWith("/hr-payroll/jabatan-struktur/struktur");

  const progress =
    totalSteps > 0
      ? Math.min(
          100,
          Math.round(
            (approvedSteps /
              totalSteps) *
              100,
          ),
        )
      : 0;

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="space-y-5">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <GlassCard
        className="
          relative
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-20
            -top-20
            h-48
            w-48
            rounded-full
            bg-[var(--brand-primary-soft)]
            blur-3xl
          "
        />

        <div
          className="
            relative
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-start
            sm:justify-between
          "
        >
          <div className="min-w-0">

            <div
              className="
                flex
                flex-wrap
                items-center
                gap-3
              "
            >
              <div
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-xl
                  border
                  border-[var(--border-soft)]
                  bg-[var(--brand-primary-soft)]
                  text-[var(--brand-primary)]
                "
              >
                <FileCheck2
                  size={18}
                />
              </div>

              <div className="min-w-0">
                <p
                  className="
                    text-[10px]
                    font-bold
                    uppercase
                    tracking-[0.14em]
                    text-[var(--text-soft)]
                  "
                >
                  Approval Request
                </p>

                <h2
                  className="
                    mt-0.5
                    truncate
                    text-lg
                    font-bold
                    text-[var(--fg)]
                  "
                >
                  {requestTitle}
                </h2>
              </div>
            </div>

          </div>

          <div
            className="
              flex
              shrink-0
              items-center
              gap-2
            "
          >
            <ApprovalStatus
              status={
                request.status
              }
              size="sm"
            />
          </div>
        </div>
      </GlassCard>

      {/* ======================================================
          SUMMARY
      ====================================================== */}

      <div
        className="
          grid
          gap-3
          sm:grid-cols-2
          xl:grid-cols-5
        "
      >
        <SummaryCard
          icon={Clock3}
          title="Status Approval"
          value={statusLabel}
          tone={
            request.status === "PENDING"
              ? "warning"
              : request.status === "APPROVED"
                ? "success"
                : request.status === "REJECTED"
                  ? "danger"
                  : "info"
          }
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={UserRound}
          title="Pemohon"
          value={
            request.requester_name ||
            "Pemohon tidak tersedia"
          }
          tone="info"
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={Clock3}
          title="Diajukan"
          value={formatDate(
            request.created_at,
          )}
          tone="warning"
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={Layers3}
          title="Workflow"
          value={workflowLabel}
          accent="primary"
          variant="glass"
          iconStyle="soft"
        />

        <SummaryCard
          icon={ShieldCheck}
          title="Progress"
          value={`${approvedSteps}/${totalSteps}`}
          description={`${progress}% workflow selesai`}
          tone={
            progress === 100
              ? "success"
              : "info"
          }
          variant="glass"
          iconStyle="soft"
        />
      </div>

      {/* ======================================================
          REQUEST INFORMATION
      ====================================================== */}

      <GlassCard
        className="
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        <SectionTitle
          title="Informasi Pengajuan"
          subtitle="Identitas dan status permohonan yang sedang ditinjau."
        />

        <div className="space-y-1">
          <KeyValueRow
            label="Jenis Pengajuan"
            value={entityLabel}
          />

          <KeyValueRow
            label="Nama Pengajuan"
            value={request.request_title || entityLabel}
          />

          <KeyValueRow
            label="Status"
            value={<ApprovalStatus status={request.status} size="sm" />}
          />

          <KeyValueRow
            label="Diajukan oleh"
            value={request.requester_name || request.requested_by || "Pemohon tidak tersedia"}
          />

          <KeyValueRow
            label="Dibuat"
            value={formatDate(
              request.created_at,
            )}
            borderTop
          />

          <KeyValueRow
            label="Diperbarui"
            value={formatDate(
              request.updated_at,
            )}
          />
        </div>
      </GlassCard>

      {isBudgetRequest && (
        <BudgetApprovalDetail budgetId={request.entity_id} />
      )}

      {isJabatanRequest && (
        <JabatanApprovalDetail jabatanId={request.entity_id} />
      )}

      {isStrukturRequest && (
        <StrukturApprovalDetail posisiId={request.entity_id} />
      )}

      {children}

      {/* ======================================================
          WORKFLOW
      ====================================================== */}

      <GlassCard
        className="
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        <div
          className="
            flex
            flex-col
            gap-4
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >
          <SectionTitle
            title="Approval Workflow"
            subtitle="Pantau status setiap step dan role yang terlibat."
          />

          <div
            className="
              flex
              shrink-0
              items-center
              gap-2
              rounded-xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              px-3
              py-2
            "
          >
            <Layers3
              size={15}
              className="
                text-[var(--brand-primary)]
              "
            />

            <span
              className="
                text-xs
                font-bold
                text-[var(--fg)]
              "
            >
              {workflowLabel}
            </span>
          </div>
        </div>

        {/* ====================================================
            PROGRESS
        ==================================================== */}

        <div
          className="
            mt-5
            rounded-2xl
            border
            border-[var(--border-soft)]
            bg-[var(--surface-soft)]
            p-4
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
            "
          >
            <div>
              <p
                className="
                  text-[10px]
                  font-bold
                  uppercase
                  tracking-[0.14em]
                  text-[var(--text-soft)]
                "
              >
                Workflow Progress
              </p>

              <p
                className="
                  mt-1
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {approvedSteps} dari{" "}
                {totalSteps} step selesai
              </p>
            </div>

            <span
              className="
                text-lg
                font-bold
                text-[var(--brand-primary)]
              "
            >
              {progress}%
            </span>
          </div>

          <div
            className="
              mt-3
              h-2
              overflow-hidden
              rounded-full
              bg-[var(--border-soft)]
            "
          >
            <div
              className="
                h-full
                rounded-full
                bg-[var(--brand-primary)]
                transition-all
                duration-500
              "
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* ====================================================
            STEPS
        ==================================================== */}

        <div
          className="
            mt-5
            space-y-3
          "
        >
          {sortedSteps.length >
          0 ? (
            sortedSteps.map(
              (step) => (
                <WorkflowStep
                  key={step.id}
                  step={step}
                  active={
                    step.step_order ===
                    currentStep
                  }
                />
              ),
            )
          ) : (
            <div
              className="
                rounded-2xl
                border
                border-dashed
                border-[var(--border-soft)]
                p-6
                text-center
              "
            >
              <p
                className="
                  text-xs
                  text-[var(--text-soft)]
                "
              >
                Workflow step belum tersedia.
              </p>
            </div>
          )}
        </div>
      </GlassCard>

      {/* ======================================================
          GOVERNANCE
      ====================================================== */}

      <GlassCard
        className="
          relative
          overflow-hidden
          p-5
          sm:p-6
        "
      >
        <div
          className="
            pointer-events-none
            absolute
            -right-16
            -top-16
            h-40
            w-40
            rounded-full
            bg-[var(--brand-primary-soft)]
            opacity-70
            blur-3xl
          "
        />

        <div className="relative">
          <ActionBar
            title="Approval Terproteksi"
            subtitle="Keputusan approval diproses melalui Approval Engine sesuai company context, actor, workflow, dan permission server."
            icon={
              <ShieldCheck
                size={20}
              />
            }
            status={{
              label:
                isPending
                  ? "Menunggu keputusan"
                  : "Read-only",
              tone:
                isPending
                  ? "warning"
                  : "info",
            }}
            align="left"
            noDivider
          />
        </div>
      </GlassCard>

      {/* ======================================================
          ACTION
      ====================================================== */}

      {isPending && (
        <>
        <GlassCard
          className="
            relative
            overflow-hidden
            p-5
            sm:p-6
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              -left-20
              -bottom-20
              h-48
              w-48
              rounded-full
              bg-[var(--brand-primary-soft)]
              opacity-60
              blur-3xl
            "
          />

          <div className="relative">
            <SectionTitle
              title="Keputusan Approval"
              subtitle="Periksa seluruh workflow sebelum memberikan keputusan."
              variant="bold"
            />

            <textarea
              value={
                actionNote
              }
              onChange={(
                event,
              ) =>
                onActionNoteChange(
                  event.target.value,
                )
              }
              disabled={
                processing
              }
              placeholder="Catatan approval atau alasan penolakan..."
              className="
                mt-5
                min-h-[110px]
                w-full
                resize-y
                rounded-2xl
                border
                border-[var(--border-soft)]
                bg-[var(--bg)]
                px-4
                py-3
                text-xs
                leading-5
                text-[var(--fg)]
                outline-none
                transition
                placeholder:text-[var(--text-soft)]
                focus:border-[var(--brand-primary)]
                focus:ring-2
                focus:ring-[var(--brand-primary)]/10
              "
            />

          </div>
        </GlassCard>

        <StickyActionCard
          icon={<ShieldCheck size={17} />}
          title="Keputusan Approval"
          description="Tinjau kembali detail pengajuan sebelum memberi keputusan."
          actionsClassName="sm:min-w-[280px]"
          actions={
            <>
              <ActionButton
                variant="danger"
                icon={XCircle}
                size="sm"
                className="flex-1 justify-center sm:flex-none"
                loading={processing}
                disabled={processing}
                onClick={onReject}
              >
                Tolak
              </ActionButton>
              <ActionButton
                variant="primary"
                icon={CheckCircle2}
                size="sm"
                className="flex-1 justify-center sm:flex-none"
                loading={processing}
                disabled={processing}
                onClick={onApprove}
              >
                Setujui
              </ActionButton>
            </>
          }
        />
        </>
      )}

      {/* ======================================================
          FINAL STATUS
      ====================================================== */}

      {!isPending && (
        <GlassCard
          className="
            overflow-hidden
            p-5
            sm:p-6
          "
        >
          <SectionTitle
            title="Status Akhir"
            subtitle="Approval request ini tidak lagi membutuhkan tindakan."
            divider={false}
          />

          <div
            className="
              flex
              flex-col
              gap-3
              rounded-2xl
              border
              border-[var(--border-soft)]
              bg-[var(--surface-soft)]
              p-4
              sm:flex-row
              sm:items-center
            "
          >
            <ApprovalStatus
              status={
                request.status
              }
              size="md"
            />

            <span
              className="
                text-xs
                leading-5
                text-[var(--text-soft)]
              "
            >
              Approval telah selesai
              dan tidak tersedia
              tindakan lanjutan
              pada halaman ini.
            </span>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
