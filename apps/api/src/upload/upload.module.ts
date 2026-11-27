//==============================================
// apps\api\src\upload\upload.module.ts
//==============================================

import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { UserModule } from '../core/users/user.module';
import { CompanyCoreModule } from '../company/company-core/company.core.module';
import { CompanyUnitsModule } from "../company-units/company-units.module";
import { SystemCompanyLogoModule } from "./system-company-logo/system-company-logo.module";
import { UnitUsahaInitialModule } from '../system/onboarding/unit-usaha-initial/unit.usaha.initial.module';
import { ProductsModule } from '../productions/products/products.module';
import { CompanyLegalitasUploadModule } from './company-legalitas/company-legalitas-upload.module';
import { ManpowerDocumentsModule } from './company-documents/manpower-documents.module';
import { PopulationUploadModule } from './population/population-upload.module';
import { AssembledProductsModule } from '../modules/assembled-products/assembled-products.module';
import { EventBannerModule } from './event-banner/event-banner.module';
import { CashAccountUploadModule } from './cash-account/cash-account-upload.module';
import { SupplierDocumentsUploadModule } from './supplier-documents/supplier-documents-upload.module';
import { UploadServiceModule } from './upload-service.module';

// === CONTROLLERS (LEGACY & AKTIF) ===
import { UploadController } from './company-logo/upload.controller';
import { UnitLogoUploadController } from './unit-logo/unit-logo.controller';
import { TenantsLogoController } from './tenants-logo/tenants-logo.controller';
import { AssetsUploadController } from './assets/assets-upload.controller';
import { AssetPicUploadController } from './assets/asset-pic-upload.controller';
import { AssetRegistrationsUploadController } from "./assets/asset-registrations.controller";
import { SystemAccountUploadController } from './system-account/system-account-upload.controller';
import { ProductUploadController } from './products-image/product-upload.controller';
import { AnggotaDocumentsController } from './anggota-documents/anggota-documents.controller';
import { AssembledProductUploadController } from './products-image/assembled-product-upload.controller';

// === SERVICES ===
import { TenantsLogoService } from './tenants-logo/tenants-logo.service';
import { SystemAccountUploadService } from './system-account/system-account-upload.service';
import { ProductUploadService } from './products-image/product-upload.service';
import { UnitLogoUploadService } from './unit-logo/unit-logo.service';


@Module({
  imports: [
    UploadServiceModule,
    CompanyCoreModule,
    SystemCompanyLogoModule,
    UnitUsahaInitialModule,
    ManpowerDocumentsModule,
    UserModule,
    ProductsModule,
    AssembledProductsModule,
    EventBannerModule,
    CompanyLegalitasUploadModule,
    CompanyUnitsModule,
    PopulationUploadModule,
    CashAccountUploadModule,
    SupplierDocumentsUploadModule,

    MulterModule.register({
      storage: memoryStorage(),
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  ],

  controllers: [
    UploadController,
    TenantsLogoController,
    SystemAccountUploadController,
    ProductUploadController,        
    AssembledProductUploadController,
    UnitLogoUploadController,
    AnggotaDocumentsController,
    AssetsUploadController,
    AssetPicUploadController,
    AssetRegistrationsUploadController,
    
  ],

  providers: [
    TenantsLogoService,
    SystemAccountUploadService,
    ProductUploadService,
    UnitLogoUploadService,
  ],

  exports: [
    UploadServiceModule,
    MulterModule,
  ],
})
export class UploadModule {}
