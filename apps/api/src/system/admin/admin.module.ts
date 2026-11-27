//===================================================
// apps/api/src/system/admin/admin.module.ts
//===================================================

import { Module } from "@nestjs/common";

import { AdminCoreController } from "./core/admin.core.controller";
import { AdminCoreService } from "./core/admin.core.service";

import { UserManagementController } from "./users-management/user.management.controller";
import { UserManagementService } from "./users-management/user.management.service";

import { TransactionModule } from "../transactions/transaction.module";
import { AdminGuard } from "../guards/admin.guard";
import { RegionalAdminGuard } from "../guards/regional-admin.guard";
import { CompanyAddonsAdminController } from "./company-addons/company-addons-admin.controller";
import { CompanyAddonsAdminService } from "./company-addons/company-addons-admin.service";
import { SystemTaxTypesAdminController } from "./tax-types/system-tax-types-admin.controller";
import { SystemTaxTypesAdminService } from "./tax-types/system-tax-types-admin.service";
import { SystemTaxObligationsAdminController } from "./tax-obligations/system-tax-obligations-admin.controller";
import { SystemTaxObligationsAdminService } from "./tax-obligations/system-tax-obligations-admin.service";
import { SystemBillingAdminController } from "./billing/system-billing-admin.controller";
import { SystemBillingAdminService } from "./billing/system-billing-admin.service";
import { SystemReceiptsAdminController } from "./receipts/system-receipts-admin.controller";
import { SystemReceiptsAdminService } from "./receipts/system-receipts-admin.service";
import { SystemCashLedgerAdminController } from "./cash-ledger/system-cash-ledger-admin.controller";
import { SystemCashLedgerAdminService } from "./cash-ledger/system-cash-ledger-admin.service";
import { SellerPaymentsAdminController } from "./seller-payments/seller-payments-admin.controller";
import { SellerPaymentsAdminService } from "./seller-payments/seller-payments-admin.service";
import { AdminDashboardController } from "./dashboard/admin-dashboard.controller";
import { AdminDashboardService } from "./dashboard/admin-dashboard.service";
import { AuthModule } from "../auth/auth.module";
import { AdminNotificationsAdminController } from "./notifications/admin-notifications-admin.controller";
import { AdminNotificationsAdminService } from "./notifications/admin-notifications-admin.service";
import { AdminSettingsController } from "./settings/admin-settings.controller";
import { AdminAuditLogService } from "./settings/services/admin-audit-log.service";
import { AdminSecurityService } from "./settings/services/admin-security.service";
import { AdminDataRetentionService } from "./settings/services/admin-data-retention.service";
import { AdminAccessRulesService } from "./settings/services/admin-access-rules.service";
import { AdminAuditLogInterceptor } from "./settings/interceptors/admin-audit-log.interceptor";
import { APP_INTERCEPTOR } from "@nestjs/core";

@Module({
  imports: [
    TransactionModule,
    AuthModule,
  ],

  controllers: [
    AdminCoreController,
    UserManagementController,
    CompanyAddonsAdminController,
    SystemTaxTypesAdminController,
    SystemTaxObligationsAdminController,
    SystemBillingAdminController,
    SystemReceiptsAdminController,
    SystemCashLedgerAdminController,
    SellerPaymentsAdminController,
    AdminDashboardController,
    AdminNotificationsAdminController,
    AdminSettingsController,
  ],

  providers: [
    AdminCoreService,
    UserManagementService,
    AdminGuard,
    RegionalAdminGuard,
    CompanyAddonsAdminService,
    SystemTaxTypesAdminService,
    SystemTaxObligationsAdminService,
    SystemBillingAdminService,
    SystemReceiptsAdminService,
    SystemCashLedgerAdminService,
    SellerPaymentsAdminService,
    AdminDashboardService,
    AdminNotificationsAdminService,
    AdminAuditLogService,
    AdminSecurityService,
    AdminDataRetentionService,
    AdminAccessRulesService,
    { provide: APP_INTERCEPTOR, useClass: AdminAuditLogInterceptor },
  ],

  exports: [
    AdminCoreService,
    UserManagementService,
    AdminGuard,
    RegionalAdminGuard,
  ],
})
export class AdminModule {}
