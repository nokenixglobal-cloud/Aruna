"use client";

import StatusPill from "@/components/ui/common/StatusPill";
import type { IncomeSourceKind } from "../types/income";

const SOURCE_STATUS: Record<IncomeSourceKind, { status: string; color: "blue" | "green" | "purple"; label: string }> = {
  MANUAL: { status: "info", color: "blue", label: "Manual" },
  OPERATIONAL: { status: "success", color: "green", label: "Operasional" },
  RECEIVABLE: { status: "published", color: "purple", label: "Pelunasan Piutang" },
};

export default function IncomeSourcePill({ source }: { source: IncomeSourceKind }) {
  const item = SOURCE_STATUS[source] ?? SOURCE_STATUS.MANUAL;
  return <StatusPill status={item.status} color={item.color} label={item.label} size="xs" />;
}
