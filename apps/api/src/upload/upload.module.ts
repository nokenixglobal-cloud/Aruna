//==============================================
// D:\aruna\apps\api\src\upload\upload.module.ts
//==============================================

import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { ProductsModule } from '../modules/products/products.module';
import { CompanyLegalitasUploadModule } from './company-legalitas/company-legalitas-upload.module';
import { CompanyCoreModule } from '../company/company-core/company.core.module';
import { UnitUsahaInitialModule } from '../system/unit-usaha-initial/unit.usaha.initial.module';
import { UserModule } from '../system/users/user.module';
import { CompanyUnitsModule } from "../company-units/company-units.module";

// === CONTROLLERS (LEGACY & AKTIF) ===
import { UploadController } from './company-logo/upload.controller';
import { UnitLogoUploadController } from './unit-logo/unit-logo.controller';
import { TenantsLogoController } from './tenants-logo/tenants-logo.controller';
import { AssetsUploadController } from './assets/assets-upload.controller';
import { AssetPicUploadController } from './assets/asset-pic-upload.controller';
import { AssetRegistrationsUploadController } from "./assets/asset-registrations.controller";
import { EventBannerModule } from './event-banner/event-banner.module';
import { SystemAccountUploadController } from './system-account/system-account-upload.controller';

// produk biasa
import { ProductUploadController } from './products-image/product-upload.controller';

// Manpawer Dokument
import { ManpowerDocumentsModule } from './company-documents/manpower-documents.module';
import { PopulationUploadModule } from './population/population-upload.module';

import { AnggotaDocumentsController } from './anggota-documents/anggota-documents.controller';


// assembled product (BARU)
import { AssembledProductUploadController } from './products-image/assembled-product-upload.controller';
import { AssembledProductsModule } from '../modules/assembled-products/assembled-products.module';

// === SERVICES ===
import { UploadService } from './company-logo/upload.service';
import { TenantsLogoService } from './tenants-logo/tenants-logo.service';
import { SystemAccountUploadService } from './system-account/system-account-upload.service';
import { ProductUploadService } from './products-image/product-upload.service';
import { UnitLogoUploadService } from './unit-logo/unit-logo.service';


@Module({
  imports: [
    CompanyCoreModule,
    UnitUsahaInitialModule,
    ManpowerDocumentsModule,
    UserModule,
    ProductsModule,
    AssembledProductsModule,
    EventBannerModule,
    CompanyLegalitasUploadModule,
    CompanyUnitsModule,
    PopulationUploadModule,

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
    UploadService,
    TenantsLogoService,
    SystemAccountUploadService,
    ProductUploadService,
    UnitLogoUploadService,
  ],

  exports: [
    UploadService,
    MulterModule,
  ],
})
export class UploadModule {}
