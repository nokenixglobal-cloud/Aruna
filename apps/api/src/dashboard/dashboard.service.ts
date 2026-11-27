//======================================================
// apps/api/src/dashboard/dashboard.service.ts
//======================================================

import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";

import { DataSource } from "typeorm";

import type {
  DashboardActivity,
  DashboardSummary,
  DashboardStat,
  DashboardRevenueTrend,
  DashboardReceivable,
  DashboardProfit,
  DashboardMarketplaceSummary,
  DashboardCapabilities,
} from "./types/dashboard-summary.types";

/* =====================================================
   TYPES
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
  unitUuids: string[] | null;
  salesUnitUuids?: string[] | null;
  marketplaceUnitUuids?: string[] | null;
  capabilities: DashboardCapabilities;
}

export interface DashboardUserContext {
  id?: string | null;
  tenant_id?: string | null;
  company_id?: string | null;
  unit_uuid?: string | null;

  scope?: string | null;
  role?: string | null;
  roles?: Array<{ name?: string | null; scope?: string | null }>;

  is_company_placement?: boolean;
  is_unit_placement?: boolean;

  units?: Array<{
    id: string;
  }>;
}

/* =====================================================
   SERVICE
===================================================== */

@Injectable()
export class DashboardService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  private readonly emptyCapabilities: DashboardCapabilities = { sales: false, marketplace: false };

  private classifyCapabilities(rows: Array<Record<string, unknown>>): DashboardCapabilities {
    const identity = rows.map((row) => [
      row.feature_key, row.permission_key, row.menu_key, row.route, row.module, row.label,
    ].filter(Boolean).join(" ").toLowerCase());
    return {
      sales: identity.some((value) => /(^|[\\/. _-])(sales|sale|penjualan|transactions?|transaksi|pos)([\\/. _-]|$)/i.test(value)),
      marketplace: identity.some((value) => /marketplace|pesanan[-_ ]?marketplace|online[-_ ]?orders?/i.test(value)),
    };
  }

  private async getPermissionCapabilities(
    userId: string,
    companyId: string,
    scope: "company" | "unit",
    unitUuid?: string,
  ): Promise<{ capabilities: DashboardCapabilities; unitUuids: string[]; salesUnitUuids: string[]; marketplaceUnitUuids: string[]; hasPermissions: boolean }> {
    const rows = scope === "company"
      ? await this.dataSource.query(
          `SELECT DISTINCT p.feature_key, m.key AS menu_key, m.route, m.module, m.label
           FROM core.user_permissions up
           INNER JOIN core.permissions p ON p.id = up.permission_id AND p.is_active = true
           LEFT JOIN core.menus m ON m.permission_key = p.feature_key AND m.is_active = true
           WHERE up.user_id = $1::uuid`, [userId],
        )
      : await this.dataSource.query(
          `SELECT DISTINCT p.feature_key, m.key AS menu_key, m.route, m.module, m.label, uup.unit_uuid
           FROM core.user_unit_permissions uup
           INNER JOIN core.permissions p ON p.id = uup.permission_id AND p.is_active = true
           INNER JOIN companies.company_units cu ON cu.unit_uuid = uup.unit_uuid AND cu.company_id = uup.company_id
           LEFT JOIN core.menus m ON m.permission_key = p.feature_key AND m.is_active = true
           WHERE uup.user_id = $1::uuid AND uup.company_id = $2::uuid
             ${unitUuid ? "AND uup.unit_uuid = $3::uuid" : ""}`,
          unitUuid ? [userId, companyId, unitUuid] : [userId, companyId],
        );

    const units = scope === "unit" && !unitUuid
      ? rows
      : [];
    const salesUnitUuids = units.filter((row: Record<string, unknown>) => this.classifyCapabilities([row]).sales)
      .map((row: { unit_uuid: string }) => String(row.unit_uuid));
    const marketplaceUnitUuids = units.filter((row: Record<string, unknown>) => this.classifyCapabilities([row]).marketplace)
      .map((row: { unit_uuid: string }) => String(row.unit_uuid));
    return {
      capabilities: this.classifyCapabilities(rows),
      unitUuids: Array.from(new Set<string>(units.map((row: { unit_uuid: string }) => String(row.unit_uuid)))),
      salesUnitUuids: Array.from(new Set<string>(salesUnitUuids)),
      marketplaceUnitUuids: Array.from(new Set<string>(marketplaceUnitUuids)),
      hasPermissions: rows.length > 0,
    };
  }

  private async getTenantCapabilities(tenantId: string): Promise<DashboardCapabilities> {
    const rows = await this.dataSource.query(
      `SELECT DISTINCT m.key AS menu_key, m.permission_key, m.route, m.module, m.label
       FROM core.tenants t
       INNER JOIN core.menus m
         ON m.is_active = true AND m.is_visible = true
       WHERE t.id = $1::uuid
         AND (
           EXISTS (SELECT 1 FROM core.menu_tenant mt WHERE mt.menu_id = m.id)
           OR EXISTS (
             SELECT 1 FROM core.menu_bidang_usaha mbu
             WHERE mbu.menu_id = m.id
               AND mbu.bidang_usaha_id = t.bidang_usaha_id
           )
         )`,
      [tenantId],
    );
    return this.classifyCapabilities(rows);
  }

  /* ===================================================
     RESOLVE CONTEXT
  =================================================== */

  async resolveContext(
    contextUuid: string,
    user: DashboardUserContext,
  ): Promise<DashboardContext> {
    if (!contextUuid) {
      throw new NotFoundException(
        "Dashboard context tidak ditemukan.",
      );
    }

    if (!user) {
      throw new ForbiddenException(
        "Context user tidak ditemukan.",
      );
    }

    const uuid =
      String(contextUuid).trim();

    const tenantId =
      user.tenant_id
        ? String(user.tenant_id)
        : null;

    const companyId =
      user.company_id
        ? String(user.company_id)
        : null;

    const unitUuid =
      user.unit_uuid
        ? String(user.unit_uuid)
        : null;

    // A user may own both a Tenant and a Company. Resolve the requested
    // Tenant by its own UUID before interpreting the user's primary scope;
    // AuthContextGuard may have selected the Company context for that user.
    if (tenantId && tenantId === uuid) {
      return {
        contextUuid: uuid,
        scope: "TENANT",
        tenantId,
        companyId: null,
        unitUuid: null,
        unitUuids: null,
        capabilities: await this.getTenantCapabilities(tenantId),
      };
    }

    /* =================================================
       TENANT
    ================================================= */

    if (
      String(user.scope ?? "")
        .trim()
        .toLowerCase() === "tenant"
    ) {
      if (
        !tenantId ||
        tenantId !== uuid
      ) {
        throw new ForbiddenException(
          "Akses dashboard tenant tidak valid.",
        );
      }

      return {
        contextUuid: uuid,
        scope: "TENANT",
        tenantId,
        companyId: null,
        unitUuid: null,
        unitUuids: null,
        capabilities: await this.getTenantCapabilities(tenantId),
      };
    }

    /* =================================================
      UNIT

      Validasi berdasarkan daftar unit yang memang
      dimiliki / dapat diakses user.

      Jangan gunakan user.unit_uuid karena field
      tersebut hanya berisi activeUnit pertama.
    ================================================= */

    const hasAccessToUnitFromList =
      Array.isArray(user.units) &&
      user.units.some((unit: any) =>
        String(unit?.unit_uuid ?? unit?.unit_id ?? unit?.id ?? "") === uuid,
      );

    const hasDirectUnitPlacement =
      !!unitUuid && unitUuid === uuid;

    let isCompanyStaff =
      String(user.role ?? "").trim().toLowerCase() === "staff" &&
      String(user.scope ?? "").trim().toLowerCase() === "company";
    if (!isCompanyStaff && Array.isArray(user.roles)) {
      isCompanyStaff = user.roles.some((role) =>
        String(role?.name ?? "").trim().toLowerCase() === "staff" &&
        String(role?.scope ?? "").trim().toLowerCase() === "company",
      );
    }

    const isCompanyOwner = Array.isArray(user.roles)
      ? user.roles.some((role) =>
          String(role?.name ?? "").trim().toLowerCase() === "owner" &&
          String(role?.scope ?? "").trim().toLowerCase() === "company",
        )
      : String(user.role ?? "").trim().toLowerCase() === "owner" &&
        String(user.scope ?? "").trim().toLowerCase() === "company";

    let hasExplicitUnitPermission = false;
    let unitCapabilities = this.emptyCapabilities;
    if (companyId && user.id) {
      const grant = await this.getPermissionCapabilities(user.id, companyId, "unit", uuid);
      unitCapabilities = grant.capabilities;
      hasExplicitUnitPermission = grant.hasPermissions;
    }

    // Company-scoped roles with explicit Unit grants may use only those
    // Units. Non-STAFF company placements retain their existing access to
    // configured Units, while a Manager placed directly in a Unit is allowed
    // only for that exact Unit UUID.
    const hasCompanyPlacementUnitAccess =
      (user.is_company_placement === true || isCompanyOwner) && !isCompanyStaff;

    const unitExistsInCompany = companyId
      ? await this.dataSource.query(
          `
            SELECT 1
            FROM companies.company_units cu
            WHERE cu.unit_uuid = $1::uuid
              AND cu.company_id = $2::uuid
            LIMIT 1
          `,
          [uuid, companyId],
        )
      : [];

    const hasAccessToUnit = unitExistsInCompany.length > 0 && (
      hasAccessToUnitFromList ||
      hasDirectUnitPlacement ||
      hasExplicitUnitPermission ||
      hasCompanyPlacementUnitAccess
    );

    if (hasAccessToUnit) {
      return {
        contextUuid: uuid,
        scope: "UNIT",
        tenantId,
        companyId,
        unitUuid: uuid,
        unitUuids: null,
        capabilities: isCompanyStaff ? unitCapabilities : { sales: true, marketplace: true },
      };
    }

    /* =================================================
       COMPANY
    ================================================= */

    if (
      user.is_company_placement === true
    ) {
      if (
        !companyId ||
        companyId !== uuid
      ) {
        throw new ForbiddenException(
          "Akses dashboard company tidak valid.",
        );
      }

      const companyGrant = isCompanyStaff && user.id
        ? await this.getPermissionCapabilities(user.id, companyId, "company")
        : null;
      const unitGrant = isCompanyStaff && user.id && !companyGrant?.capabilities.sales && !companyGrant?.capabilities.marketplace
        ? await this.getPermissionCapabilities(user.id, companyId, "unit")
        : null;
      if (isCompanyStaff && !companyGrant?.hasPermissions && !unitGrant?.unitUuids.length) {
        throw new ForbiddenException("Akun ini belum memiliki izin dashboard Company atau Unit.");
      }
      return {
        contextUuid: uuid,
        scope: "COMPANY",
        tenantId,
        companyId,
        unitUuid: null,
        unitUuids: !companyGrant?.capabilities.sales && !companyGrant?.capabilities.marketplace && unitGrant?.unitUuids.length ? unitGrant.unitUuids : null,
        salesUnitUuids: companyGrant?.capabilities.sales ? null : unitGrant?.salesUnitUuids ?? [],
        marketplaceUnitUuids: companyGrant?.capabilities.marketplace ? null : unitGrant?.marketplaceUnitUuids ?? [],
        capabilities: isCompanyStaff
          ? (companyGrant?.capabilities.sales || companyGrant?.capabilities.marketplace ? companyGrant.capabilities : unitGrant?.capabilities ?? this.emptyCapabilities)
          : { sales: true, marketplace: true },
      };
    }

    /* =================================================
       FALLBACK COMPANY
    ================================================= */

    if (
      companyId &&
      companyId === uuid
    ) {
      const companyGrant = isCompanyStaff && user.id
        ? await this.getPermissionCapabilities(user.id, companyId, "company")
        : null;
      const unitGrant = isCompanyStaff && user.id && !companyGrant?.capabilities.sales && !companyGrant?.capabilities.marketplace
        ? await this.getPermissionCapabilities(user.id, companyId, "unit")
        : null;
      if (isCompanyStaff && !companyGrant?.hasPermissions && !unitGrant?.unitUuids.length) {
        throw new ForbiddenException("Akun ini belum memiliki izin dashboard Company atau Unit.");
      }
      return {
        contextUuid: uuid,
        scope: "COMPANY",
        tenantId,
        companyId,
        unitUuid: null,
        unitUuids: !companyGrant?.capabilities.sales && !companyGrant?.capabilities.marketplace && unitGrant?.unitUuids.length ? unitGrant.unitUuids : null,
        salesUnitUuids: companyGrant?.capabilities.sales ? null : unitGrant?.salesUnitUuids ?? [],
        marketplaceUnitUuids: companyGrant?.capabilities.marketplace ? null : unitGrant?.marketplaceUnitUuids ?? [],
        capabilities: isCompanyStaff
          ? (companyGrant?.capabilities.sales || companyGrant?.capabilities.marketplace ? companyGrant.capabilities : unitGrant?.capabilities ?? this.emptyCapabilities)
          : { sales: true, marketplace: true },
      };
    }

    throw new ForbiddenException(
      "Dashboard context tidak sesuai dengan akses user.",
    );
  }

  /* ===================================================
     BUILD SALES SCOPE
  =================================================== */

  private buildSalesScope(
    context: DashboardContext,
  ) {
    if (context.scope === "TENANT") {
      return {
        where: `${context.capabilities.sales ? "" : "FALSE AND "}
          t.tenant_id = $1
          AND t.unit_uuid IS NULL
        `,
        params: [
          context.tenantId,
        ],
      };
    }

    if (context.scope === "UNIT") {
      return {
        where: `${context.capabilities.sales ? "" : "FALSE AND "}
          t.unit_uuid = $1
          AND t.tenant_id IS NULL
        `,
        params: [
          context.unitUuid,
        ],
      };
    }

    /*
     * COMPANY
     *
     * Company tidak menyimpan transaksi langsung.
     * Transaksi berasal dari seluruh unit milik company.
     */
    const useSalesUnitScope = Array.isArray(context.salesUnitUuids);
    return {
      where: `${context.capabilities.sales ? "" : "FALSE AND "}${useSalesUnitScope ? "t.unit_uuid = ANY($1::uuid[]) AND t.tenant_id IS NULL" : `
        t.unit_uuid IN (
          SELECT cu.unit_uuid
          FROM companies.company_units cu
          WHERE cu.company_id = $1
        )
        AND t.tenant_id IS NULL
      `}`,
      params: useSalesUnitScope ? [context.salesUnitUuids] : [context.companyId],
    };
  }

  /* ===================================================
     BUILD MARKETPLACE ORDER SCOPE
  =================================================== */

  private buildMarketplaceOrderScope(
    context: DashboardContext,
  ) {
    if (context.scope === "TENANT") {
      return {
        where: `${context.capabilities.marketplace ? "" : "FALSE AND "}
          o.tenant_id = $1
          AND o.unit_uuid IS NULL
        `,
        params: [context.tenantId],
      };
    }

    if (context.scope === "UNIT") {
      return {
        where: `${context.capabilities.marketplace ? "" : "FALSE AND "}
          o.unit_uuid = $1
          AND o.tenant_id IS NULL
        `,
        params: [context.unitUuid],
      };
    }

    const useMarketplaceUnitScope = Array.isArray(context.marketplaceUnitUuids);
    return {
      where: `${context.capabilities.marketplace ? "" : "FALSE AND "}${useMarketplaceUnitScope ? "o.unit_uuid = ANY($1::uuid[]) AND o.tenant_id IS NULL" : `
        o.unit_uuid IN (
          SELECT cu.unit_uuid
          FROM companies.company_units cu
          WHERE cu.company_id = $1
        )
        AND o.tenant_id IS NULL
      `}`,
      params: useMarketplaceUnitScope ? [context.marketplaceUnitUuids] : [context.companyId],
    };
  }

  /* ===================================================
     SUMMARY
  =================================================== */

  async getSummary(
    contextUuid: string,
    user: DashboardUserContext,
  ): Promise<DashboardSummary> {
    const context =
      await this.resolveContext(
        contextUuid,
        user,
      );

    const scope =
      this.buildSalesScope(
        context,
      );

    const marketplaceScope =
      this.buildMarketplaceOrderScope(context);

    /* =================================================
       SALES KPI
    ================================================= */

    const salesResult =
      await this.dataSource.query(
        `
        SELECT
          COUNT(*)::int AS transaction_count,

          COALESCE(
            SUM(t.grand_total),
            0
          )::numeric AS sales_total,

          COALESCE(
            SUM(
              CASE
                WHEN t.created_at >= CURRENT_DATE
                THEN t.grand_total
                ELSE 0
              END
            ),
            0
          )::numeric AS today_sales,

          COUNT(
            CASE
              WHEN t.created_at >= CURRENT_DATE
              THEN 1
            END
          )::int AS today_transactions

        FROM sales.transactions t

        WHERE
          ${scope.where}

          AND t.status = 'paid'

          AND COALESCE(
            t.is_refund,
            false
          ) = false
        `,
        scope.params,
      );

    const sales =
      salesResult?.[0] ?? {
        transaction_count: 0,
        sales_total: 0,
        today_sales: 0,
        today_transactions: 0,
      };

    /* =================================================
       MARKETPLACE ORDERS
    ================================================= */

    const marketplaceResult =
      await this.dataSource.query(
        `
        SELECT
          COUNT(*)::int AS order_count,

          COUNT(*) FILTER (
            WHERE o.created_at >= CURRENT_DATE
          )::int AS today_order_count,

          COUNT(*) FILTER (
            WHERE
              UPPER(COALESCE(o.payment_status, '')) = 'PAID'
              AND UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')
          )::int AS paid_order_count,

          COUNT(*) FILTER (
            WHERE
              UPPER(COALESCE(o.payment_status, '')) IN ('UNPAID', 'PENDING')
              AND UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')
          )::int AS pending_payment_count,

          COUNT(*) FILTER (
            WHERE UPPER(COALESCE(o.status, '')) IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')
          )::int AS cancelled_order_count,

          COUNT(*) FILTER (
            WHERE
              UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')
              AND UPPER(COALESCE(o.payment_status, '')) NOT IN ('PAID', 'UNPAID', 'PENDING')
          )::int AS other_order_count,

          COALESCE(
            SUM(o.total_amount) FILTER (
              WHERE UPPER(COALESCE(o.payment_status, '')) = 'PAID'
                AND UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')
            ),
            0
          )::numeric AS paid_order_total

        FROM inventory.orders o

        WHERE
          ${marketplaceScope.where}
          AND o.customer_user_id IS NOT NULL
        `,
        marketplaceScope.params,
      );

    const marketplace: DashboardMarketplaceSummary = {
      orderCount: Number(marketplaceResult?.[0]?.order_count ?? 0),
      todayOrderCount: Number(marketplaceResult?.[0]?.today_order_count ?? 0),
      paidOrderCount: Number(marketplaceResult?.[0]?.paid_order_count ?? 0),
      pendingPaymentCount: Number(marketplaceResult?.[0]?.pending_payment_count ?? 0),
      cancelledOrderCount: Number(marketplaceResult?.[0]?.cancelled_order_count ?? 0),
      otherOrderCount: Number(marketplaceResult?.[0]?.other_order_count ?? 0),
      paidOrderTotal: Number(marketplaceResult?.[0]?.paid_order_total ?? 0),
      revenueTrend: [],
    };

    const marketplaceTrendResult =
      await this.dataSource.query(
        `
        SELECT
          day::date AS date,
          COALESCE(SUM(o.total_amount), 0)::numeric AS revenue

        FROM generate_series(
          CURRENT_DATE - INTERVAL '6 days',
          CURRENT_DATE,
          INTERVAL '1 day'
        ) AS day

        LEFT JOIN inventory.orders o
          ON DATE(o.order_date) = day::date
          AND ${marketplaceScope.where}
          AND o.customer_user_id IS NOT NULL
          AND UPPER(COALESCE(o.payment_status, '')) = 'PAID'
          AND UPPER(COALESCE(o.status, '')) NOT IN ('CANCELLED', 'CANCELED', 'VOID', 'REJECTED')

        GROUP BY day::date
        ORDER BY day::date ASC
        `,
        marketplaceScope.params,
      );

    marketplace.revenueTrend = marketplaceTrendResult.map(
      (item: { date: string | Date; revenue: string | number }) => {
        const date = new Date(item.date);
        return {
          date: date.toISOString().slice(0, 10),
          label: date.toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
          value: Number(item.revenue ?? 0),
        };
      },
    );

    /* =================================================
      RECEIVABLE / DP
    ================================================= */

    const receivableResult =
      await this.dataSource.query(
        `
        SELECT
          COALESCE(
            SUM(p.amount),
            0
          )::numeric AS total_dp,

          COALESCE(
            SUM(p.paid_amount),
            0
          )::numeric AS total_paid,

          COALESCE(
            SUM(
              CASE
                WHEN p.remaining_amount > 0
                THEN p.remaining_amount
                ELSE 0
              END
            ),
            0
          )::numeric AS outstanding,

          COUNT(*)::int AS transaction_count,

          COUNT(
            CASE
              WHEN p.pay_mode = 'dp'
              THEN 1
            END
          )::int AS partial_count

        FROM sales.payments p
        INNER JOIN sales.transactions t
          ON t.id = p.transaction_id

        WHERE
          ${scope.where}

          AND t.status = 'paid'

          AND COALESCE(
            t.is_refund,
            false
          ) = false
        `,
        scope.params,
      );

    const receivable:
      DashboardReceivable = {
        totalReceivable:
          Number(
            receivableResult?.[0]?.outstanding ?? 0,
          ),

        totalDp:
          Number(
            receivableResult?.[0]?.total_dp ?? 0,
          ),

        totalPaid:
          Number(
            receivableResult?.[0]?.total_paid ?? 0,
          ),

        outstanding:
          Number(
            receivableResult?.[0]?.outstanding ?? 0,
          ),

        transactionCount:
          Number(
            receivableResult?.[0]?.transaction_count ?? 0,
          ),

        partialCount:
          Number(
            receivableResult?.[0]?.partial_count ?? 0,
          ),
      };      
    /* =================================================
       REVENUE TREND — 7 HARI
    ================================================= */

    const revenueResult =
      await this.dataSource.query(
        `
        SELECT
          day::date AS date,

          COALESCE(
            SUM(t.grand_total),
            0
          )::numeric AS revenue

        FROM generate_series(
          CURRENT_DATE - INTERVAL '6 days',
          CURRENT_DATE,
          INTERVAL '1 day'
        ) AS day

        LEFT JOIN sales.transactions t
          ON DATE(t.created_at) = day::date
          AND ${scope.where.replace(
            /t\./g,
            "t.",
          )}
          AND t.status = 'paid'
          AND COALESCE(
            t.is_refund,
            false
          ) = false

        GROUP BY
          day::date

        ORDER BY
          day::date ASC
        `,
        scope.params,
      );

    const revenueTrend:
      DashboardRevenueTrend[] =
        revenueResult.map(
          (item: {
            date: string | Date;
            revenue: string | number;
          }) => {
            const date =
              new Date(
                item.date,
              );

            return {
              date:
                date
                  .toISOString()
                  .slice(0, 10),

              label:
                date.toLocaleDateString(
                  "id-ID",
                  {
                    day: "2-digit",
                    month: "short",
                  },
                ),

              value:
                Number(
                  item.revenue ?? 0,
                ),
            };
          },
        );

    /* =================================================
       RECENT SALES
    ================================================= */

    const activityResult =
      await this.dataSource.query(
        `
        SELECT
          t.id,
          t.invoice_number,
          t.grand_total,
          t.payment_channel,
          t.created_at

        FROM sales.transactions t

        WHERE
          ${scope.where}

          AND t.status = 'paid'

          AND COALESCE(
            t.is_refund,
            false
          ) = false

        ORDER BY
          t.created_at DESC

        LIMIT 8
        `,
        scope.params,
      );

    const marketplaceActivityResult =
      await this.dataSource.query(
        `
        SELECT
          o.id,
          o.order_number,
          o.total_amount,
          o.payment_status,
          o.created_at

        FROM inventory.orders o

        WHERE
          ${marketplaceScope.where}
          AND o.customer_user_id IS NOT NULL

        ORDER BY
          o.created_at DESC

        LIMIT 8
        `,
        marketplaceScope.params,
      );

    /* =================================================
       STATS
    ================================================= */

    const stats:
      DashboardStat[] = context.capabilities.sales ? [
        {
          id: "today_sales",
          label: "Penjualan Hari Ini",
          value:
            Number(
              sales.today_sales ?? 0,
            ),
          icon: "TrendingUp",
          color:
            "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10",
          currency: true,
        },

        {
          id: "today_transactions",
          label: "Transaksi Hari Ini",
          value:
            Number(
              sales.today_transactions ?? 0,
            ),
          icon: "ReceiptText",
          color:
            "bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10",
        },

        {
          id: "total_sales",
          label: "Total Penjualan",
          value:
            Number(
              sales.sales_total ?? 0,
            ),
          icon: "Wallet",
          color:
            "bg-violet-100 text-violet-600 dark:bg-violet-500/10",
          currency: true,
        },

        {
          id: "total_transactions",
          label: "Total Transaksi",
          value:
            Number(
              sales.transaction_count ?? 0,
            ),
          icon: "BarChart3",
          color:
            "bg-amber-100 text-amber-600 dark:bg-amber-500/10",
        },
      ] : [];

    /* =================================================
       ACTIVITIES
    ================================================= */

    const offlineActivities:
      DashboardActivity[] =
        activityResult.map(
          (item: {
            id: string | number;
            invoice_number?: string | null;
            grand_total?: string | number | null;
            payment_channel?: string | null;
            created_at?: string | Date | null;
          }) => ({
            id:
              String(item.id),

            title:
              item.invoice_number
                ? `Penjualan ${item.invoice_number}`
                : "Transaksi Penjualan",

            description:
              `${
                item.payment_channel ??
                "Pembayaran"
              } • Rp ${Number(
                item.grand_total ?? 0,
              ).toLocaleString(
                "id-ID",
              )}`,

            time:
              item.created_at
                ? new Date(
                    item.created_at,
                  ).toISOString()
                : undefined,

            type: "SALE",
          }),
        );

    const onlineActivities: DashboardActivity[] =
      marketplaceActivityResult.map(
        (item: {
          id: string | number;
          order_number?: string | null;
          total_amount?: string | number | null;
          payment_status?: string | null;
          created_at?: string | Date | null;
        }) => ({
          id: `marketplace-${String(item.id)}`,
          title: item.order_number
            ? `Pesanan Marketplace ${item.order_number}`
            : "Pesanan Marketplace",
          description: `${String(item.payment_status ?? "Menunggu pembayaran").replace(/[_-]+/g, " ")} • Rp ${Number(item.total_amount ?? 0).toLocaleString("id-ID")}`,
          time: item.created_at
            ? new Date(item.created_at).toISOString()
            : undefined,
          type: "MARKETPLACE_ORDER",
        }),
      );

    const activities = [...offlineActivities, ...onlineActivities]
      .sort((left, right) => {
        const leftTime = left.time ? new Date(left.time).getTime() : 0;
        const rightTime = right.time ? new Date(right.time).getTime() : 0;
        return rightTime - leftTime;
      })
      .slice(0, 8);

      /* =================================================
        PROFIT & MARGIN
      ================================================= */

      const profitResult =
        await this.dataSource.query(
          `
          SELECT
            COALESCE(
              SUM(oi.total),
              0
            )::numeric AS revenue,

            COALESCE(
              SUM(
                CASE
                  /* =========================================
                    ASSEMBLED PRODUCT
                  ========================================= */
                  WHEN oi.assembled_product_id IS NOT NULL
                  THEN
                    COALESCE(
                      (
                        SELECT
                          s.total_cost
                        FROM inventory.product_assembled_cost_snapshots s
                        WHERE
                          s.assembled_product_id =
                            oi.assembled_product_id

                          AND (
                            (
                              t.tenant_id IS NOT NULL
                              AND s.tenant_id = t.tenant_id
                              AND s.unit_uuid IS NULL
                            )
                            OR
                            (
                              t.unit_uuid IS NOT NULL
                              AND s.unit_uuid = t.unit_uuid
                              AND s.tenant_id IS NULL
                            )
                          )

                        ORDER BY
                          s.created_at DESC

                        LIMIT 1
                      ),
                      0
                    ) * oi.quantity

                  /* =========================================
                    REGULAR PRODUCT
                  ========================================= */
                  ELSE
                    COALESCE(
                      (
                        SELECT
                          pup.cost_price
                        FROM inventory.product_unit_prices pup
                        WHERE
                          pup.product_id =
                            oi.product_id

                          AND (
                            pup.variant_id =
                              oi.variant_id
                            OR (
                              pup.variant_id IS NULL
                              AND oi.variant_id IS NULL
                            )
                          )

                          AND pup.unit_id =
                            oi.unit_id

                          AND pup.is_active = true

                          AND (
                            (
                              t.tenant_id IS NOT NULL
                              AND pup.tenant_id = t.tenant_id
                              AND pup.unit_uuid IS NULL
                            )
                            OR
                            (
                              t.unit_uuid IS NOT NULL
                              AND pup.unit_uuid = t.unit_uuid
                              AND pup.tenant_id IS NULL
                            )
                          )

                        LIMIT 1
                      ),
                      0
                    ) * oi.quantity
                END
              ),
              0
            )::numeric AS cost_of_goods_sold,

            COUNT(
              DISTINCT t.id
            )::int AS transaction_count

          FROM sales.order_items oi

          INNER JOIN sales.orders o
            ON o.id = oi.order_id

          INNER JOIN sales.transactions t
            ON t.order_id = o.id

          WHERE
            ${scope.where}

            AND t.status = 'paid'

            AND COALESCE(
              t.is_refund,
              false
            ) = false
          `,
          scope.params,
        );

      const profitRow =
        profitResult?.[0] ?? {};

      const revenue =
        Number(
          profitRow.revenue ?? 0,
        );

      const costOfGoodsSold =
        Number(
          profitRow.cost_of_goods_sold ?? 0,
        );

      const grossProfit =
        revenue -
        costOfGoodsSold;

      const grossMargin =
        revenue > 0
          ? (
              (grossProfit / revenue) *
              100
            )
          : 0;

      const profit: DashboardProfit = {
        revenue,
        costOfGoodsSold,
        grossProfit,
        grossMargin,
        transactionCount:
          Number(
            profitRow.transaction_count ?? 0,
          ),
      };
    /* =================================================
       RETURN
    ================================================= */

    return {
      context,
      stats,
      activities,
      revenueTrend,
      receivable,
      profit,
      marketplace,
    };
  }
}
