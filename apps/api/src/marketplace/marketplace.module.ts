//========================================================
// D:\aruna\apps\api\src\marketplace\marketplace.module.ts
//========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';


import { ChatModule } from "./chat/chat.module";
import { CartModule } from "./cart/cart.module";
/* ================= PRODUCT CLASSES ================= */
import { ProductClassesController } from './product-classes/product-classes.controller';
import { ProductClassesService } from './product-classes/product-classes.service';
import { ProductClass } from './product-classes/entities/product-class.entity';

/* ================= PRODUCT TYPES ================= */
import { ProductTypeEntity } from './product-types/entities/product-type.entity';
import { ProductTypesController } from './product-types/product-types.controller';
import { ProductTypesService } from './product-types/product-types.service';

/* ================= CATEGORIES ================= */
import { ProductCategoryEntity } from './product-categories/entities/product-category.entity';
import { ProductCategoriesController } from './product-categories/product-categories.controller';
import { ProductCategoriesService } from './product-categories/product-categories.service';

/* ================= BRANDS ================= */
import { BrandsModule } from './brands/brands.module';
import { BrandConfigurationModule } from "./brand-configuration/brand-configuration.module";
import { ProductUnitConfigurationModule } from './product-unit-configuration/product-unit-configuration.module';

/* ================= PRODUCT CONFIGURATION ================= */
import { ProductConfiguration } from './product-configuration/entities/product-configuration.entity';
import { ProductConfigurationController } from './product-configuration/product-configuration.controller';
import { ProductConfigurationService } from './product-configuration/product-configuration.service';

/* ================= PRODUCT SETTINGS ================= */
import { ProductsSettingsController } from './products-settings/products-settings.controller';
import { ProductsSettingsService } from './products-settings/products-settings.service';

/* ================= PRODUCT UNITS ================= */
import { ProductUnitsModule } from './product-units/product-units.module';


@Module({
  imports: [
    // 🔥 REGISTER ENTITY UNTUK SEMUA REPOSITORY MARKETPLACE
    TypeOrmModule.forFeature([
      ProductConfiguration,
      ProductClass,
      ProductCategoryEntity,
      ProductTypeEntity,
    ]),
      ProductUnitsModule, // ✅ PRODUCT UNITS
      ChatModule,
      CartModule,
      BrandsModule, 
      BrandConfigurationModule,
      ProductUnitConfigurationModule,   
  ],

  controllers: [
    /* ===== MASTER DATA ===== */
    ProductClassesController,
    ProductTypesController,
    ProductCategoriesController,
    
    /* ===== PRODUCT CONFIG ===== */
    ProductConfigurationController,

    /* ===== PRODUCT SETTINGS ===== */
    ProductsSettingsController,
  ],

  providers: [
    ProductClassesService,
    ProductTypesService,
    ProductCategoriesService,
    
    /* ===== PRODUCT CONFIG ===== */
    ProductConfigurationService,

    /* ===== PRODUCT SETTINGS ===== */
    ProductsSettingsService,
  ],

  exports: [
    ProductTypesService,
    ProductCategoriesService,
    /* ===== EXPORT SUPAYA BISA DIPAKAI MODULE LAIN ===== */
    ProductConfigurationService,
    ProductsSettingsService,
  ],
})
export class MarketplaceModule {}
