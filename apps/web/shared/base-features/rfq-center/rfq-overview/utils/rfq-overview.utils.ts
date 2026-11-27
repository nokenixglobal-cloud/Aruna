//=================================================================================
//apps\web\shared\base-features\rfq-center\rfq-overview\utils\rfq-overview.utils.ts
//=================================================================================
import type { RFQOverviewData, RFQOverviewMetrics } from "../types/rfq-overview.types";

export function getRFQOverviewMetrics(data: RFQOverviewData): RFQOverviewMetrics {
  const isAccepted = (status?: string | null) => String(status ?? "").toUpperCase() === "ACCEPTED";
  const isActiveExecution = (status: string) => !["COMPLETED", "CANCELLED"].includes(String(status).toUpperCase());

  return {
    totalRFQs: data.rfqs.length,
    draftRFQs: data.rfqs.filter((item) => item.status === "draft").length,
    publishedRFQs: data.rfqs.filter((item) => item.status === "published").length,
    closedRFQs: data.rfqs.filter((item) => item.status === "closed").length,
    offers: data.rfqs.reduce((sum, item) => sum + item.offers, 0),
    activeNegotiations: data.negotiations.filter((item) => Number(item.round_count) > 0 && !isAccepted(item.latest_round_status)).length,
    acceptedNegotiations: data.negotiations.filter((item) => isAccepted(item.latest_round_status)).length,
    activeExecutions: data.executions.filter((item) => isActiveExecution(item.status)).length,
    completedExecutions: data.executions.filter((item) => String(item.status).toUpperCase() === "COMPLETED").length,
  };
}

export function formatOverviewDate(value?: string | null) {
  if (!value) return "Tanggal belum tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Tanggal belum tersedia"
    : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function formatOverviewMoney(value?: number | string | null) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Belum ada nilai";
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}
