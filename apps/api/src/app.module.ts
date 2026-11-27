//====================================
// apps\api\src\app.module.ts
//====================================

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { RouterModule } from '@nestjs/core';

// ==================== EXISTING MODULES ====================
import { DashboardModule } from './dashboard/dashboard.module';
import { AssetsModule } from './assets/assets.module';
import { S3ObjectStorageModule } from './upload/s3-object-storage.module';
import { UploadModule } from './upload/upload.module';
import { SystemModule } from './system/system.module';
import { SettingsSystemsModule } from "./settings/settings-system.module";
import { MenuModule } from './core/base-menus/menu.module';
import { CompanyModule } from './company/company.module';
import { KoperasiModule } from './koperasi/koperasi.module';
import { ApprovalModule } from './approvals/approval.module';
import { CompanyUnitsModule } from './company-units/company-units.module';
import { AppUserModule } from './app-users/app-user.module';
import { DocumentsModule } from "./company/documents/documents.module";
import { WilayahModule } from './wilayah/wilayah.module';
import { ModulesModule } from './modules/modules.module';
import { ProductionsModule } from "./productions/productions.module";
import { EventsModule } from "./events/events.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { SalesModule } from "./sales/sales.module";
import { CoreModule } from "./core/core.module";
import { MasterModule } from "./master/master.module";
import { MarketplaceModule } from "./marketplace/marketplace.module";
import { TenantMenuGuard } from "./core/authz/tenant-menu.guard";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot(typeOrmConfig),

    DashboardModule,
    MasterModule,
    WilayahModule,
    ModulesModule,
    ApprovalModule,
    AssetsModule,
    S3ObjectStorageModule,
    UploadModule,
    SystemModule,
    SettingsSystemsModule,
    MenuModule,
    CoreModule,
    CompanyModule,
    KoperasiModule,
    CompanyUnitsModule,
    DocumentsModule,
    AppUserModule,
    ProductionsModule,
    NotificationsModule,
    EventsModule,
    SalesModule,
    MarketplaceModule,
  ],
  providers: [TenantMenuGuard],
})
export class AppModule {}

