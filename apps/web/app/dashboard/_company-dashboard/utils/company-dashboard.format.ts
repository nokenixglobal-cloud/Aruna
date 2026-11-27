import type { CompanyDashboardSummary } from "../types/company-dashboard.types";

export const EMPTY_COMPANY_DASHBOARD_SUMMARY: CompanyDashboardSummary = {
  context: {
    contextUuid: "",
    scope: "COMPANY",
    tenantId: null,
    companyId: null,
    unitUuid: null,
    unitUuids: null,
    capabilities: { sales: false, marketplace: false },
  },
  stats: [],
  activities: [],
  revenueTrend: [],
  receivable: {
    totalReceivable: 0,
    totalDp: 0,
    totalPaid: 0,
    outstanding: 0,
    transactionCount: 0,
    partialCount: 0,
  },
  profit: {
    revenue: 0,
    costOfGoodsSold: 0,
    grossProfit: 0,
    grossMargin: 0,
    transactionCount: 0,
  },
  marketplace: {
    orderCount: 0,
    todayOrderCount: 0,
    paidOrderCount: 0,
    pendingPaymentCount: 0,
    cancelledOrderCount: 0,
    otherOrderCount: 0,
    paidOrderTotal: 0,
    revenueTrend: [],
  },
};

export function formatCompanyDashboardCurrency(value: number | string) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatCompanyDashboardCount(value: number | string) {
  return new Intl.NumberFormat("id-ID").format(Number(value) || 0);
}

export function formatCompanyDashboardActivityTime(value?: string) {
  if (!value) return "Waktu tidak tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatCompanyDashboardDate(value = new Date()) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
}
