//=============================================
// D:\aruna\apps\api\src\system\system.module.ts
//=============================================

import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { BillingModule } from './billing/billing.module';
import { SystemSecurityModule } from './system-security/system-security.module';
import { SystemApprovalModule } from './system-approval/system-approval.module';
import { SystemSettingsModule } from './settings/system-settings.module';
import { SetupAwalModule } from './setup-awal/setup.awal.module';
import { TenantsModule } from './create-tenants/tenants.module';
import { TransactionModule } from './transactions/transaction.module';
import { UnitUsahaInitialModule } from './unit-usaha-initial/unit.usaha.initial.module';
import { CompanyTypeModule } from "./company-type/company-type.module";
import { SystemAccountsModule } from "./system-accounts/system-accounts.module";
import { BidangUsahaModule } from "./bidang-usaha/bidang-usaha.module";
import { UserModule } from './users/user.module';

/* === SYSTEM CONTROLLERS === */
import { SystemMasterController } from "./controllers/system-master.controller";

@Module({
  imports: [
    AuthModule,
    AdminModule,
    BillingModule,
    SystemSecurityModule,
    SystemSettingsModule,
    SetupAwalModule,
    TenantsModule,
    TransactionModule,
    UnitUsahaInitialModule,
    CompanyTypeModule,
    BidangUsahaModule,
    SystemAccountsModule,
    UserModule,
    SystemApprovalModule,
  ],

  /* 🔥 INI YANG KUNCI */
  controllers: [
    SystemMasterController,
  ],

  exports: [
    AuthModule,
    AdminModule,
    TransactionModule,
    TenantsModule,
  ],
})
export class SystemModule {}
