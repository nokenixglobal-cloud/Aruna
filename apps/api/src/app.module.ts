//====================================
// D:\aruna\apps\api\src\app.module.ts
//====================================

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { RouterModule } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

// ==================== EXISTING MODULES ====================
import { AssetsModule } from './assets/assets.module';
import { UploadModule } from './upload/upload.module';
import { SystemModule } from './system/system.module';
import { MenuModule } from './menu/menu.module';
import { CompanyModule } from './company/company.module';
import { KoperasiModule } from './koperasi/koperasi.module';
import { TenantModule } from './tenant/tenant.module';
import { ApprovalModule } from './approvals/approval.module';
import { CompanyUnitsModule } from './company-units/company-units.module';
import { CoreSettingsModule } from './settings/core-settings.module';
import { AppUserModule } from './app-users/app-user.module';
import { DocumentsModule } from "./company/documents/documents.module";
import { WilayahModule } from './wilayah/wilayah.module';
import { ModulesModule } from './modules/modules.module';
import { MarketplaceModule } from "./marketplace/marketplace.module";
import { EventsModule } from "./events/events.module";
import { NotificationsModule } from "./notifications/notifications.module";
import { SalesModule } from "./sales/sales.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot(typeOrmConfig),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    WilayahModule,
    ModulesModule,
    ApprovalModule,
    AssetsModule,
    UploadModule,
    SystemModule,
    MenuModule,
    CompanyModule,
    KoperasiModule,
    CompanyUnitsModule,
    TenantModule,
    CoreSettingsModule,
    DocumentsModule,
    AppUserModule,
    MarketplaceModule,
    NotificationsModule,
    EventsModule,
    SalesModule,
  ],
})
export class AppModule {}
