//======================================================
// apps/api/src/dashboard/types/dashboard-summary.types.ts
//======================================================

/* =====================================================
   SCOPE
===================================================== */

export type DashboardScope =
  | "TENANT"
  | "COMPANY"
  | "UNIT";

/* =====================================================
   CONTEXT
===================================================== */

export interface DashboardContext {
  contextUuid: string;

  scope: DashboardScope;

  tenantId?: string | null;

  companyId?: string | null;

  unitUuid?: string | null;
  unitUuids?: string[] | null;
  salesUnitUuids?: string[] | null;
  marketplaceUnitUuids?: string[] | null;
  capabilities: DashboardCapabilities;
}

export interface DashboardCapabilities {
  sales: boolean;
  marketplace: boolean;
}

/* =====================================================
   STAT
===================================================== */

export interface DashboardStat {
  id: string;

  label: string;

  value: number | string;

  icon?: string;

  color?: string;

  currency?: boolean;
}

/* =====================================================
   ACTIVITY
===================================================== */

export interface DashboardActivity {
  id: string;

  title: string;

  description?: string;

  time?: string;

  type?: string;
}

/* =====================================================
   REVENUE TREND
===================================================== */

export interface DashboardRevenueTrend {
  /**
   * Tanggal dalam format YYYY-MM-DD.
   */
  date: string;

  /**
   * Label yang siap ditampilkan di chart.
   */
  label: string;

  /**
   * Total pendapatan pada tanggal tersebut.
   */
  value: number;
}

/* =====================================================
   RECEIVABLE / DP
===================================================== */

export interface DashboardReceivable {
  totalReceivable: number;

  totalDp: number;

  totalPaid: number;

  outstanding: number;

  transactionCount: number;

  partialCount: number;
}

/* =====================================================
   PROFIT & MARGIN
===================================================== */

export interface DashboardProfit {
  revenue: number;

  costOfGoodsSold: number;

  grossProfit: number;

  grossMargin: number;

  transactionCount: number;
}

/* =====================================================
   MARKETPLACE SUMMARY
===================================================== */

export interface DashboardMarketplaceSummary {
  orderCount: number;
  todayOrderCount: number;
  paidOrderCount: number;
  pendingPaymentCount: number;
  cancelledOrderCount: number;
  otherOrderCount: number;
  paidOrderTotal: number;
  revenueTrend: DashboardRevenueTrend[];
}

/* =====================================================
   SUMMARY
===================================================== */

export interface DashboardSummary {
  context: DashboardContext;

  stats: DashboardStat[];

  activities: DashboardActivity[];

  /**
   * Trend pendapatan 7 hari terakhir.
   */
  revenueTrend: DashboardRevenueTrend[];

  /**
   * Piutang dan pembayaran DP.
   */
  receivable: DashboardReceivable;

  /**
   * Profit dan margin kotor.
   */
  profit: DashboardProfit;

  /** Marketplace orders are kept separate from POS sales transactions. */
  marketplace: DashboardMarketplaceSummary;
}
