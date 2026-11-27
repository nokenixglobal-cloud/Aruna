//==============================================================================
// apps\web\app\dashboard\(company)\approvals-center\workflow\[id]\components\ApprovalHeader.tsx
//==============================================================================

"use client";

import GlassCard from "@/components/ui/cards/GlassCard";
import StatusPill from "@/components/ui/common/StatusPill";
import type { Approval } from "../../types/approval.types";

type Props = {
  approval: Approval;
};

export default function ApprovalHeader({
  approval,
}: Props) {
  return (
    <GlassCard>
      <div
        className="
          relative
          overflow-hidden
          rounded-2xl
        "
      >
        {/* =================================================
            THEME ACCENT
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            left-0
            right-0
            top-0
            h-px
            opacity-70
          "
          style={{
            background: `
              linear-gradient(
                90deg,
                transparent,
                var(--primary),
                var(--accent),
                transparent
              )
            `,
          }}
        />

        {/* =================================================
            HEADER CONTENT
        ================================================= */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            px-1
            py-1
          "
        >
          {/* TITLE */}

          <div className="min-w-0">
            <h2
              className="
                text-xl
                font-bold
                tracking-tight
                text-[var(--fg)]
              "
            >
              Detail Approval
            </h2>

            <div
              className="
                mt-1
                flex
                items-center
                gap-2
                text-sm
                text-[var(--text-muted)]
              "
            >
              <span
                className="
                  h-1.5
                  w-1.5
                  shrink-0
                  rounded-full
                  bg-[var(--primary)]
                "
              />

              <span>
                Diajukan pada{" "}
                {approval.created_at
                  ? new Date(
                      approval.created_at,
                    ).toLocaleString(
                      "id-ID",
                    )
                  : "-"}
              </span>
            </div>
          </div>

          {/* STATUS */}

          <div className="shrink-0">
            <StatusPill
              status={approval.status}
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}