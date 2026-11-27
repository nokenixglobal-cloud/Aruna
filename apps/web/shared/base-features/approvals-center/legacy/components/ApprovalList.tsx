// ============================================================
// apps\web\shared\base-features\approvals\components\ApprovalList.tsx
// ============================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";

import ApprovalRow from "./ApprovalRow";

import {
  ApprovalItem,
} from "../types/approval.types";

// ============================================================
// PROPS
// ============================================================

interface Props {
  approvals: ApprovalItem[];

  loading?: boolean;

  onReview: (
    approval: ApprovalItem,
  ) => void;
}

// ============================================================
// SKELETON ROW
// ============================================================

function SkeletonRow() {
  return (
    <GlassCard
      className="
        relative
        overflow-hidden
        p-4
        sm:p-5
      "
    >
      {/* ====================================================
          SHIMMER
      ==================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          inset-y-0
          -left-1/2
          w-1/2
          animate-[shimmer_1.8s_infinite]
          bg-gradient-to-r
          from-transparent
          via-white/10
          to-transparent
          dark:via-white/[0.04]
        "
      />

      <div
        className="
          flex
          items-center
          gap-4
        "
      >
        {/* AVATAR */}

        <div
          className="
            h-11
            w-11
            shrink-0
            animate-pulse
            rounded-full
            bg-[var(--surface-soft)]
          "
        />

        {/* CONTENT */}

        <div className="min-w-0 flex-1 space-y-3">
          <div
            className="
              h-3
              w-32
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              h-2.5
              w-48
              max-w-[70%]
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />
        </div>

        {/* STATUS */}

        <div
          className="
            hidden
            h-6
            w-20
            animate-pulse
            rounded-full
            bg-[var(--surface-soft)]
            sm:block
          "
        />

        {/* ACTION */}

        <div
          className="
            h-9
            w-9
            shrink-0
            animate-pulse
            rounded-xl
            bg-[var(--surface-soft)]
          "
        />
      </div>
    </GlassCard>
  );
}

// ============================================================
// LOADING STATE
// ============================================================

function ApprovalListSkeleton() {
  return (
    <div
      className="space-y-3"
      aria-label="Memuat daftar approval"
      aria-busy="true"
    >
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </div>
  );
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalList({
  approvals,
  loading = false,
  onReview,
}: Props) {
  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <ApprovalListSkeleton />
    );
  }

  // ==========================================================
  // LIST
  // ==========================================================

  return (
    <div
      className="
        space-y-3
      "
    >
      {approvals.map(
        (approval) => (
          <ApprovalRow
            key={approval.id}
            approval={approval}
            onReview={onReview}
          />
        ),
      )}
    </div>
  );
}
