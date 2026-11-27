// ============================================================
// apps\web\shared\base-features\approvals-center\components\ApprovalRow.tsx
// ============================================================

"use client";

import {
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileCheck2,
  Layers3,
  UserRound,
  XCircle,
} from "lucide-react";

import InteractiveCard from "@/components/ui/cards/InteractiveCard";

import type {
  ApprovalRequestListItem,
} from "../types/approval.types";

import {
  getApprovalEntityLabel,
  getApprovalWorkflowLabel,
} from "../utils/approval.constants";

import ApprovalStatus from "./ApprovalStatus";

// ============================================================
// PROPS
// ============================================================

interface Props {
  approval: ApprovalRequestListItem;

  selected?: boolean;

  onReview: (
    approval: ApprovalRequestListItem,
  ) => void;
}

// ============================================================
// STATUS ICON
// ============================================================

function getStatusIcon(
  status: ApprovalRequestListItem["status"],
) {
  switch (status) {
    case "APPROVED":
      return CheckCircle2;

    case "REJECTED":
      return XCircle;

    case "PENDING":
      return Clock3;

    case "CANCELLED":
    default:
      return FileCheck2;
  }
}

// ============================================================
// DATE
// ============================================================

function formatDate(
  value: string,
) {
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
// COMPONENT
// ============================================================

export default function ApprovalRow({
  approval,
  selected = false,
  onReview,
}: Props) {
  const entityLabel =
    getApprovalEntityLabel(
      approval.entity_type,
    );

  const requestTitle =
    approval.request_title ||
    approval.menu_label ||
    entityLabel;

  const StatusIcon =
    getStatusIcon(
      approval.status,
    );

  const requester =
    approval.requester_name ||
    "Pemohon tidak diketahui";

  const workflow =
    getApprovalWorkflowLabel(
      approval.workflow_mode,
    );

  const progress =
    approval.total_steps > 0
      ? Math.min(
          100,
          Math.round(
            (approval.approved_steps /
              approval.total_steps) *
              100,
          ),
        )
      : 0;

  const handleReview =
    () => {
      onReview(approval);
    };

  return (
    <InteractiveCard
      variant="neutral"
      onClick={handleReview}
      className={`
        group
        w-full
        cursor-pointer
        overflow-hidden
        p-0
        transition-all
        duration-200
        ${
          selected
            ? "border-[var(--brand-primary)]/30 bg-[var(--brand-primary-soft)]/60 shadow-[0_14px_40px_rgba(0,0,0,0.08)]"
            : "hover:-translate-y-0.5 hover:border-[var(--brand-primary)]/20 hover:shadow-[0_18px_50px_rgba(0,0,0,0.10)]"
        }
      `}
    >
      {/* ======================================================
          DESKTOP
      ====================================================== */}

      <div
        className="
          hidden
          min-h-[96px]
          items-center
          lg:flex
        "
      >
        {/* ENTITY */}

        <div
          className="
            min-w-0
            flex-1
            px-6
            py-4
          "
        >
          <div
            className="
              flex
              min-w-0
              items-center
              gap-3
            "
          >
            <div
              className={`
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                transition-colors
                ${
                  selected
                    ? "border-[var(--brand-primary)]/20 bg-[var(--bg)] text-[var(--brand-primary)]"
                    : "border-[var(--border-soft)] bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]"
                }
              `}
            >
              <StatusIcon
                size={18}
              />
            </div>

            <div className="min-w-0">
              <div
                className="
                  flex
                  min-w-0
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
                  title={requestTitle}
                >
                  {requestTitle}
                </p>

                <span
                  className="
                    shrink-0
                    rounded-full
                    bg-[var(--brand-primary-soft)]
                    px-2
                    py-0.5
                    text-[9px]
                    font-bold
                    uppercase
                    tracking-[0.1em]
                    text-[var(--brand-primary)]
                  "
                >
                  {approval.menu_label || entityLabel}
                </span>
              </div>

              <p
                className="
                  mt-1
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
                title={`Menu: ${approval.menu_label || entityLabel}`}
              >
                Menu: {approval.menu_label || entityLabel}
              </p>
            </div>
          </div>
        </div>

        {/* REQUESTER */}

        <div
          className="
            w-[200px]
            shrink-0
            px-5
          "
        >
          <p
            className="
              mb-1
              text-[9px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            Pemohon
          </p>

          <div
            className="
              flex
              min-w-0
              items-center
              gap-1.5
            "
          >
            <UserRound
              size={13}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <span
              className="
                min-w-0
                truncate
                text-xs
                font-medium
                text-[var(--fg)]
              "
              title={requester}
            >
              {requester}
            </span>
          </div>
        </div>

        {/* WORKFLOW */}

        <div
          className="
            w-[155px]
            shrink-0
            px-5
          "
        >
          <p
            className="
              mb-1
              text-[9px]
              font-bold
              uppercase
              tracking-[0.14em]
              text-[var(--text-soft)]
            "
          >
            Workflow
          </p>

          <div
            className="
              flex
              items-center
              gap-1.5
            "
          >
            <Layers3
              size={13}
              className="
                shrink-0
                text-[var(--brand-primary)]
              "
            />

            <span
              className="
                text-xs
                font-medium
                text-[var(--fg)]
              "
            >
              {workflow}
            </span>
          </div>
        </div>

        {/* PROGRESS */}

        <div
          className="
            w-[150px]
            shrink-0
            px-5
          "
        >
          <div
            className="
              flex
              items-center
              justify-between
              gap-2
            "
          >
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Progress
            </p>

            <span
              className="
                text-[10px]
                font-bold
                text-[var(--fg)]
              "
            >
              {approval.approved_steps}/
              {approval.total_steps}
            </span>
          </div>

          <div
            className="
              mt-2
              h-1.5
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
              "
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* STATUS */}

        <div
          className="
            flex
            w-[150px]
            shrink-0
            items-center
            justify-between
            gap-2
            pl-4
            pr-5
          "
        >
          <div>
            <p
              className="
                mb-1
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Status
            </p>

            <ApprovalStatus
              status={
                approval.status
              }
              size="xs"
            />
          </div>

          <ChevronRight
            size={16}
            className="
              shrink-0
              text-[var(--text-soft)]
              transition-transform
              group-hover:translate-x-0.5
            "
          />
        </div>
      </div>

      {/* ======================================================
          MOBILE
      ====================================================== */}

      <div
        className="
          block
          w-full
          p-4
          lg:hidden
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
            <StatusIcon
              size={18}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div
              className="
                flex
                items-center
                gap-2
              "
            >
              <p
                className="
                  min-w-0
                  flex-1
                  truncate
                  text-sm
                  font-bold
                  text-[var(--fg)]
                "
              >
                {requestTitle}
              </p>

              <ChevronRight
                size={15}
                className="
                  shrink-0
                  text-[var(--text-soft)]
                "
              />
            </div>

            <div
              className="
                mt-1
                flex
                min-w-0
                items-center
                gap-2
              "
            >
              <span
                className="
                  shrink-0
                  rounded-full
                  bg-[var(--brand-primary-soft)]
                  px-2
                  py-0.5
                  text-[9px]
                  font-bold
                  uppercase
                  text-[var(--brand-primary)]
                "
              >
                {approval.menu_label || entityLabel}
              </span>

              <span
                className="
                  min-w-0
                  truncate
                  text-[10px]
                  text-[var(--text-soft)]
                "
              >
                Pemohon: {requester}
              </span>
            </div>
          </div>
        </div>

        {/* PROGRESS */}

        <div className="mt-4">
          <div
            className="
              flex
              items-center
              justify-between
              gap-2
            "
          >
            <span
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Approval Progress
            </span>

            <span
              className="
                text-[10px]
                font-semibold
                text-[var(--fg)]
              "
            >
              {approval.approved_steps}/
              {approval.total_steps}
            </span>
          </div>

          <div
            className="
              mt-2
              h-1.5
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
              "
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* DATA */}

        <div
          className="
            mt-4
            grid
            grid-cols-2
            gap-4
            border-t
            border-[var(--border-soft)]
            pt-4
            sm:grid-cols-4
          "
        >
          <div className="min-w-0">
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Pemohon
            </p>

            <p
              className="
                mt-1
                truncate
                text-[11px]
                font-medium
                text-[var(--fg)]
              "
            >
              {requester}
            </p>
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Workflow
            </p>

            <p
              className="
                mt-1
                truncate
                text-[11px]
                font-medium
                text-[var(--fg)]
              "
            >
              {workflow}
            </p>
          </div>

          <div className="min-w-0">
            <p
              className="
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Diajukan
            </p>

            <p
              className="
                mt-1
                truncate
                text-[11px]
                font-medium
                text-[var(--fg)]
              "
            >
              {formatDate(
                approval.created_at,
              )}
            </p>
          </div>

          <div className="min-w-0">
            <p
              className="
                mb-1
                text-[9px]
                font-bold
                uppercase
                tracking-[0.14em]
                text-[var(--text-soft)]
              "
            >
              Status
            </p>

            <ApprovalStatus
              status={
                approval.status
              }
              size="xs"
            />
          </div>
        </div>
      </div>
    </InteractiveCard>
  );
}
