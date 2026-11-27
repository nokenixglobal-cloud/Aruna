// ============================================================
// apps\web\shared\base-features\approvals-center\components\ApprovalList.tsx
// ============================================================

"use client";

import {
  CheckCircle2,
  Inbox,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import IconWrapper from "@/components/ui/common/IconWrapper";

import type {
  ApprovalRequestListItem,
} from "../types/approval.types";

import ApprovalRow from "./ApprovalRow";

// ============================================================
// PROPS
// ============================================================

interface Props {
  approvals: ApprovalRequestListItem[];

  loading?: boolean;

  selectedId?:
    | string
    | null;

  onReview: (
    approval: ApprovalRequestListItem,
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
        p-0
      "
    >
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

      {/* DESKTOP */}

      <div
        className="
          hidden
          min-h-[96px]
          items-center
          lg:flex
        "
      >
        <div
          className="
            flex
            flex-1
            items-center
            gap-3
            px-6
          "
        >
          <div
            className="
              h-10
              w-10
              shrink-0
              animate-pulse
              rounded-xl
              bg-[var(--surface-soft)]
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
                h-3
                w-36
                animate-pulse
                rounded-full
                bg-[var(--surface-soft)]
              "
            />

            <div
              className="
                h-2.5
                w-52
                animate-pulse
                rounded-full
                bg-[var(--surface-soft)]
              "
            />
          </div>
        </div>

        <div
          className="
            w-[200px]
            px-5
          "
        >
          <div
            className="
              h-2.5
              w-16
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              mt-2
              h-3
              w-28
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />
        </div>

        <div
          className="
            w-[155px]
            px-5
          "
        >
          <div
            className="
              h-2.5
              w-20
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              mt-2
              h-3
              w-24
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />
        </div>

        <div
          className="
            w-[150px]
            px-5
          "
        >
          <div
            className="
              h-2
              w-full
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />

          <div
            className="
              mt-2
              h-1.5
              w-full
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />
        </div>

        <div
          className="
            flex
            w-[150px]
            items-center
            gap-2
            px-5
          "
        >
          <div
            className="
              h-6
              w-20
              animate-pulse
              rounded-full
              bg-[var(--surface-soft)]
            "
          />
        </div>
      </div>

      {/* MOBILE */}

      <div
        className="
          block
          p-4
          lg:hidden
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
              h-10
              w-10
              shrink-0
              animate-pulse
              rounded-xl
              bg-[var(--surface-soft)]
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
                w-24
                animate-pulse
                rounded-full
                bg-[var(--surface-soft)]
              "
            />
          </div>
        </div>

        <div
          className="
            mt-4
            h-1.5
            w-full
            animate-pulse
            rounded-full
            bg-[var(--surface-soft)]
          "
        />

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
          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="space-y-2"
              >
                <div
                  className="
                    h-2
                    w-14
                    animate-pulse
                    rounded-full
                    bg-[var(--surface-soft)]
                  "
                />

                <div
                  className="
                    h-3
                    w-20
                    animate-pulse
                    rounded-full
                    bg-[var(--surface-soft)]
                  "
                />
              </div>
            ),
          )}
        </div>
      </div>
    </GlassCard>
  );
}

// ============================================================
// SKELETON LIST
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
      <SkeletonRow />
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function ApprovalListEmpty() {
  return (
    <div
      className="
        flex
        min-h-[360px]
        flex-col
        items-center
        justify-center
        rounded-2xl
        border
        border-dashed
        border-[var(--border-soft)]
        bg-[var(--surface-soft)]/30
        px-6
        text-center
      "
    >
      <IconWrapper
        icon={CheckCircle2}
        variant="success"
        size={24}
        className="
          h-14
          w-14
          rounded-2xl
        "
      />

      <p
        className="
          mt-4
          text-sm
          font-bold
          text-[var(--fg)]
        "
      >
        Tidak ada pengajuan
      </p>

      <p
        className="
          mt-1
          max-w-sm
          text-xs
          leading-5
          text-[var(--text-soft)]
        "
      >
        Tidak ada approval yang sesuai
        dengan filter saat ini.
      </p>
    </div>
  );
}

// ============================================================
// COMPONENT
// ============================================================

export default function ApprovalList({
  approvals,
  loading = false,
  selectedId = null,
  onReview,
}: Props) {
  if (loading) {
    return (
      <ApprovalListSkeleton />
    );
  }

  if (
    !approvals ||
    approvals.length === 0
  ) {
    return (
      <ApprovalListEmpty />
    );
  }

  return (
    <div className="space-y-3">
      {approvals.map(
        (approval) => (
          <ApprovalRow
            key={approval.id}
            approval={approval}
            selected={
              selectedId ===
              approval.id
            }
            onReview={onReview}
          />
        ),
      )}
    </div>
  );
}