//======================================================
// apps/web/workspace/services/workspace.service.ts
//======================================================

import axios from "@/lib/axios";

import type {
  DashboardMenu,
  DashboardUnit,
  DashboardCompany,
} from "@/app/dashboard/_core/types";

import type {
  WorkspaceData,
  WorkspaceHero,
  WorkspaceStat,
  WorkspaceActivity,
} from "../types/workspace.types";

/* =====================================================
   DASHBOARD SUMMARY TYPES
===================================================== */

export type DashboardScope =
  | "TENANT"
  | "COMPANY"
  | "UNIT";

export interface DashboardContext {
  contextUuid: string;
  scope: DashboardScope;
  tenantId: string | null;
  companyId: string | null;
  unitUuid: string | null;
  unitUuids?: string[] | null;
  salesUnitUuids?: string[] | null;
  marketplaceUnitUuids?: string[] | null;
  capabilities: { sales: boolean; marketplace: boolean };
}

export interface DashboardRevenueTrend {
  date: string;
  label: string;
  value: number;
}

export interface DashboardReceivable {
  totalReceivable: number;
  totalDp: number;
  totalPaid: number;
  outstanding: number;
  transactionCount: number;
  partialCount: number;
}

export interface DashboardProfit {
  revenue: number;
  costOfGoodsSold: number;
  grossProfit: number;
  grossMargin: number;
  transactionCount: number;
}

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

export interface DashboardSummary {
  context: DashboardContext;
  stats: WorkspaceStat[];
  activities: WorkspaceActivity[];
  revenueTrend: DashboardRevenueTrend[];
  receivable: DashboardReceivable;
  profit: DashboardProfit;
  marketplace: DashboardMarketplaceSummary;
}

export interface DashboardSummaryResponse {
  context: DashboardContext;
  stats: WorkspaceStat[];
  activities: WorkspaceActivity[];
  revenueTrend?: DashboardRevenueTrend[];
  receivable?: Partial<DashboardReceivable>;
  profit?: Partial<DashboardProfit>;
  marketplace?: Partial<DashboardMarketplaceSummary>;
}

/* =====================================================
   RESULT
===================================================== */

export interface WorkspaceResult {
  hero: WorkspaceHero;
  workspace: WorkspaceData;
  isBaseWorkspace: boolean;
}

/* =====================================================
   BUILD WORKSPACE
===================================================== */

export function buildWorkspace(
  company: DashboardCompany | null,
  unit: DashboardUnit | null,
  menus: DashboardMenu[],
  rootMenu: DashboardMenu | null,
  isAdminMode: boolean,
): WorkspaceResult {
  const isBaseWorkspace =
    rootMenu?.is_base_menu === true;

  /* ===================================================
     HERO
  =================================================== */

  const hero: WorkspaceHero =
    isAdminMode
      ? {
          title:
            rootMenu?.label ??
            "",
          subtitle:
            "Master Bidang Usaha",
          logo: null,
        }
      : isBaseWorkspace
        ? {
            title:
              company?.company_name ??
              "",
            subtitle:
              rootMenu?.label ??
              "",
            logo:
              company?.company_logo ??
              null,
          }
        : {
            title:
              unit?.nama_unit ??
              "",
            subtitle:
              rootMenu?.label ??
              "",
            logo:
              unit?.logo_unit ??
              null,
          };

  /* ===================================================
     WORKSPACE
  =================================================== */

  const workspace: WorkspaceData = {
    company,
    unit:
      isAdminMode
        ? null
        : unit,
    menus,
  };

  /* ===================================================
     RETURN
  =================================================== */

  return {
    hero,
    workspace,
    isBaseWorkspace,
  };
}

/* =====================================================
   LOAD DASHBOARD SUMMARY
===================================================== */

/**
 * Mengambil:
 *
 * - KPI
 * - aktivitas
 * - trend pendapatan
 * - piutang / DP
 * - profit & margin
 *
 * berdasarkan contextUuid aktif.
 *
 * Context ditentukan oleh backend:
 *
 * TENANT  → tenant context
 * COMPANY → company context
 * UNIT    → unit context
 */

export async function loadDashboardSummary(
  contextUuid: string,
): Promise<DashboardSummary> {
  const emptyContext: DashboardContext = {
    contextUuid:
      contextUuid || "",
    scope: "COMPANY",
    tenantId: null,
    companyId: null,
    unitUuid: null,
    unitUuids: null,
    salesUnitUuids: null,
    marketplaceUnitUuids: null,
    capabilities: { sales: false, marketplace: false },
  };

  const emptyReceivable: DashboardReceivable = {
    totalReceivable: 0,
    totalDp: 0,
    totalPaid: 0,
    outstanding: 0,
    transactionCount: 0,
    partialCount: 0,
  };

  const emptyProfit: DashboardProfit = {
    revenue: 0,
    costOfGoodsSold: 0,
    grossProfit: 0,
    grossMargin: 0,
    transactionCount: 0,
  };

  const emptyMarketplace: DashboardMarketplaceSummary = {
    orderCount: 0,
    todayOrderCount: 0,
    paidOrderCount: 0,
    pendingPaymentCount: 0,
    cancelledOrderCount: 0,
    otherOrderCount: 0,
    paidOrderTotal: 0,
    revenueTrend: [],
  };

  if (!contextUuid) {
    return {
      context: emptyContext,
      stats: [],
      activities: [],
      revenueTrend: [],
      receivable: emptyReceivable,
      profit: emptyProfit,
      marketplace: emptyMarketplace,
    };
  }

  const response =
    await axios.get<DashboardSummaryResponse>(
      `/dashboard/${contextUuid}/summary`,
    );

  const data =
    response.data;

  /* ===================================================
     REVENUE TREND
  =================================================== */

  const revenueTrend =
    Array.isArray(
      data?.revenueTrend,
    )
      ? data.revenueTrend
          .map((item) => ({
            date:
              String(
                item?.date ?? "",
              ),

            label:
              String(
                item?.label ?? "",
              ),

            value:
              Number(
                item?.value ?? 0,
              ),
          }))
          .filter(
            (item) =>
              item.date !== "" &&
              Number.isFinite(
                item.value,
              ),
          )
      : [];

  /* ===================================================
     RECEIVABLE / DP
  =================================================== */

  const receivableData =
    data?.receivable;

  const receivable: DashboardReceivable = {
    totalReceivable:
      Number(
        receivableData?.totalReceivable ??
          0,
      ),

    totalDp:
      Number(
        receivableData?.totalDp ??
          0,
      ),

    totalPaid:
      Number(
        receivableData?.totalPaid ??
          0,
      ),

    outstanding:
      Number(
        receivableData?.outstanding ??
          0,
      ),

    transactionCount:
      Number(
        receivableData?.transactionCount ??
          0,
      ),

    partialCount:
      Number(
        receivableData?.partialCount ??
          0,
      ),
  };

  /* ===================================================
     PROFIT & MARGIN
  =================================================== */

  const profitData =
    data?.profit;

  const profit: DashboardProfit = {
    revenue:
      Number(
        profitData?.revenue ??
          0,
      ),

    costOfGoodsSold:
      Number(
        profitData?.costOfGoodsSold ??
          0,
      ),

    grossProfit:
      Number(
        profitData?.grossProfit ??
          0,
      ),

    grossMargin:
      Number(
        profitData?.grossMargin ??
          0,
      ),

    transactionCount:
      Number(
        profitData?.transactionCount ??
          0,
      ),
  };

  const marketplaceData = data?.marketplace;
  const marketplace: DashboardMarketplaceSummary = {
    orderCount: Number(marketplaceData?.orderCount ?? 0),
    todayOrderCount: Number(marketplaceData?.todayOrderCount ?? 0),
    paidOrderCount: Number(marketplaceData?.paidOrderCount ?? 0),
    pendingPaymentCount: Number(marketplaceData?.pendingPaymentCount ?? 0),
    cancelledOrderCount: Number(marketplaceData?.cancelledOrderCount ?? 0),
    otherOrderCount: Number(marketplaceData?.otherOrderCount ?? 0),
    paidOrderTotal: Number(marketplaceData?.paidOrderTotal ?? 0),
    revenueTrend: Array.isArray(marketplaceData?.revenueTrend)
      ? marketplaceData.revenueTrend.map((item) => ({
          date: String(item?.date ?? ""),
          label: String(item?.label ?? "-"),
          value: Number(item?.value ?? 0),
        })).filter((item) => item.date !== "" && Number.isFinite(item.value))
      : [],
  };

  /* ===================================================
     RETURN
  =================================================== */

  return {
    context: {
      ...emptyContext,
      ...(data?.context ?? {}),
      capabilities: {
        sales: Boolean(data?.context?.capabilities?.sales),
        marketplace: Boolean(data?.context?.capabilities?.marketplace),
      },
    },

    stats:
      Array.isArray(
        data?.stats,
      )
        ? data.stats
        : [],

    activities:
      Array.isArray(
        data?.activities,
      )
        ? data.activities
        : [],

    revenueTrend,

    receivable,

    profit,
    marketplace,
  };
}

/* =====================================================
   MODULE MENU OPTIONS
===================================================== */

interface BuildModuleMenuOptions {
  pathname: string;

  company:
    DashboardCompany | null;

  activeUnit:
    DashboardUnit | null;

  activeMenus:
    DashboardMenu[];

  isAdminMode:
    boolean;
}

/* =====================================================
   BUILD MODULE MENU
===================================================== */

export function buildModuleMenu({
  pathname,
  company,
  activeUnit,
  activeMenus,
  isAdminMode,
}: BuildModuleMenuOptions) {
  let bidangUsahaKode:
    | string
    | undefined;

  /* ===================================================
     ADMIN MODE
     
     Contoh:
     /dashboard/master/jasa-produksi
  =================================================== */

  if (isAdminMode) {
    const match =
      pathname.match(
        /^\/dashboard\/master\/([^/]+)/,
      );

    bidangUsahaKode =
      match?.[1];
  } else {
    /* =================================================
       UNIT MODE
    ================================================= */

    bidangUsahaKode =
      activeUnit
        ?.bidang_usaha?.[0]
        ?.kode;
  }

  /* ===================================================
     ROOT MENU
  =================================================== */

  const rootMenu =
    bidangUsahaKode
      ? activeMenus.find(
          (menu) =>
            menu.key ===
              bidangUsahaKode ||
            menu.module ===
              bidangUsahaKode,
        ) ?? null
      : null;

  /* ===================================================
     RETURN
  =================================================== */

  return {
    company,
    activeUnit,
    rootMenu,
    menus:
      rootMenu?.children ??
      [],
  };
}

