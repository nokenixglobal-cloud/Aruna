//===================================================================
// apps\web\shared\unit-features\inventory\inventory-balances\components\InventoryActivity.tsx
//===================================================================

"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ClipboardCheck,
  FileUp,
  RefreshCcw,
} from "lucide-react";

import GlassCard from "@/components/ui/cards/GlassCard";
import SectionTitle from "@/components/ui/common/SectionTitle";
import EmptyState from "@/components/ui/common/EmptyState";
import IconWrapper from "@/components/ui/common/IconWrapper";
import StatusPill from "@/components/ui/common/StatusPill";

import {
  getActivityLabel,
  getActivityStatus,
} from "../utils/inventory.helpers";

import type {
  InventoryActivity as InventoryActivityItem,
} from "../types/inventory.types";

interface InventoryActivityProps {
  activities: InventoryActivityItem[];
}

function getActivityIcon(
  type: InventoryActivityItem["type"]
) {
  switch (type) {
    case "in":
      return ArrowDownToLine;

    case "out":
      return ArrowUpFromLine;

    case "adjustment":
      return RefreshCcw;

    case "opname":
      return ClipboardCheck;

    case "import":
      return FileUp;

    default:
      return ClipboardCheck;
  }
}

function getIconVariant(
  type: InventoryActivityItem["type"]
): "success" | "warning" | "primary" {
  switch (type) {
    case "in":
      return "success";

    case "out":
      return "warning";

    default:
      return "primary";
  }
}

export default function InventoryActivity({
  activities,
}: InventoryActivityProps) {
  return (
    <GlassCard
      className="
        overflow-hidden
        rounded-3xl
        p-0
      "
    >
      <div
        className="
          flex
          items-center
          justify-between
          gap-4
          border-b
          border-[var(--border-soft)]
          px-6
          py-5
        "
      >
        <div className="flex min-w-0 items-start gap-3">
          <IconWrapper
            icon={ClipboardCheck}
            variant="primary"
            size={17}
          />

          <SectionTitle
            title="Aktivitas Terbaru"
            subtitle="Pergerakan inventory terakhir."
          />
        </div>

        <StatusPill
          status="info"
          size="xs"
          variant="soft"
          label="Live activity"
        />
      </div>

      <div className="p-6">
        {activities.length === 0 ? (
          <EmptyState
            title="Belum ada aktivitas"
            description="Aktivitas inventory akan tampil di sini."
          />
        ) : (
          <div className="relative space-y-6">
            <div
              className="
                absolute
                bottom-3
                left-[18px]
                top-3
                w-px
                bg-[var(--border-soft)]
              "
            />

            {activities.map((activity, index) => {
              const Icon = getActivityIcon(
                activity.type
              );

              const iconVariant =
                getIconVariant(activity.type);

              const status =
                getActivityStatus(activity.type);

              return (
                <div
                  key={`${activity.id}-${index}`}
                  className="
                    relative
                    flex
                    items-start
                    gap-4
                  "
                >
                  <IconWrapper
                    icon={Icon}
                    variant={iconVariant}
                    size={16}
                    className="
                      relative
                      z-10
                      h-9
                      w-9
                      rounded-full
                      border
                      border-[var(--surface)]
                      shadow-sm
                    "
                  />

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div
                      className="
                        flex
                        flex-col
                        gap-1
                        sm:flex-row
                        sm:items-center
                        sm:justify-between
                      "
                    >
                      <p className="text-sm font-medium text-[var(--fg)]">
                        {activity.text}
                      </p>

                      <span className="shrink-0 text-xs text-[var(--text-soft)]">
                        {activity.time}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <StatusPill
                        status={status}
                        size="xs"
                        variant="soft"
                        label={getActivityLabel(
                          activity.type
                        )}
                        icon={<Icon size={11} />}
                      />

                      {typeof activity.quantity ===
                        "number" && (
                        <span className="text-xs text-[var(--text-soft)]">
                          {activity.quantity > 0
                            ? `+${activity.quantity}`
                            : activity.quantity}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </GlassCard>
  );
}

