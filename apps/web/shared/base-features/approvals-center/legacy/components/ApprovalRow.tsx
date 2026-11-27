// ============================================================
// apps\web\shared\base-features\approvals\components\ApprovalRow.tsx
// ============================================================

"use client";

import {
  Clock3,
  FileCheck2,
  Phone,
  UserRound,
} from "lucide-react";

import InteractiveCard from "@/components/ui/cards/InteractiveCard";
import StatusPill from "@/components/ui/common/StatusPill";

import {
  ApprovalItem,
} from "../types/approval.types";

import {
  getApprovalEntityLabel,
} from "../utils/approval.constants";

interface Props {
  approval: ApprovalItem;

  onReview: (
    approval: ApprovalItem,
  ) => void;
}

export default function ApprovalRow({
  approval,
  onReview,
}: Props) {
  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const entityLabel =
    getApprovalEntityLabel(
      approval.entity_type,
    );

  const entityName =
    approval.entity_name ||
    entityLabel;

  const requester =
    approval.nama ||
    approval.email ||
    "Pemohon tidak diketahui";

  const requesterPhone =
    approval.no_hp ||
    "-";

  const formattedDate =
    approval.created_at
      ? new Date(
          approval.created_at,
        ).toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "-";

  // ==========================================================
  // REVIEW
  // ==========================================================

  const handleReview = () => {
    onReview(approval);
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <InteractiveCard
      variant="neutral"
      onClick={handleReview}
      className="
        w-full
        cursor-pointer
        overflow-hidden
        p-0
        transition-all
        hover:-translate-y-0.5
        hover:shadow-[0_18px_50px_rgba(0,0,0,0.10)]
        dark:hover:shadow-[0_20px_55px_rgba(0,0,0,0.28)]
      "
    >
{/* ======================================================
    DESKTOP
====================================================== */}

<div
  className="
    hidden
    w-full
    lg:flex
    lg:items-center
    lg:px-6
    lg:py-4
  "
>
  {/* ====================================================
      PENGAJUAN
  ==================================================== */}

  <div
    className="
      min-w-0
      flex-1
      pr-0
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
        className="
          relative
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          border
          border-[var(--border-soft)]
          bg-[var(--brand-primary-soft)]
          text-[var(--brand-primary)]
          shadow-sm
        "
      >
        <FileCheck2 size={18} />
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
            title={entityName}
          >
            {entityName}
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
              tracking-[0.12em]
              text-[var(--brand-primary)]
            "
          >
            {entityLabel}
          </span>
        </div>
      </div>
    </div>
  </div>

  {/* ====================================================
      PEMOHON
  ==================================================== */}

  <div
    className="
      w-[210px]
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

  {/* ====================================================
      NO HP
  ==================================================== */}

  <div
    className="
      w-[160px]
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
      No. HP
    </p>

    <div
      className="
        flex
        min-w-0
        items-center
        gap-1.5
      "
    >
      <Phone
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
        title={requesterPhone}
      >
        {requesterPhone}
      </span>
    </div>
  </div>

  {/* ====================================================
      DIAJUKAN
  ==================================================== */}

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
      Diajukan
    </p>

    <div
      className="
        flex
        min-w-0
        items-center
        gap-1.5
      "
    >
      <Clock3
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
      >
        {formattedDate}
      </span>
    </div>
  </div>

  {/* ====================================================
      STATUS
  ==================================================== */}

  <div
    className="
      w-[125px]
      shrink-0
      pl-5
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
      Status
    </p>

    <StatusPill
      status={approval.status}
      size="sm"
      variant="soft"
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
        {/* HEADER */}

        <div
          className="
            flex
            min-w-0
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

          <div className="min-w-0 flex-1">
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
              >
                {entityName}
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
                  text-[var(--brand-primary)]
                "
              >
                {entityLabel}
              </span>
            </div>
          </div>
        </div>

        {/* MOBILE DATA */}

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
          {/* PEMOHON */}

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

          {/* HP */}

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
              No. HP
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
              {requesterPhone}
            </p>
          </div>

          {/* DIAJUKAN */}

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
              {formattedDate}
            </p>
          </div>

          {/* STATUS */}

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

            <StatusPill
              status={approval.status}
              size="xs"
              variant="soft"
            />
          </div>
        </div>
      </div>
    </InteractiveCard>
  );
}