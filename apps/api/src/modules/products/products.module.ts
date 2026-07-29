//==========================================================
// D:\aruna\apps\api\src\modules\products\products.module.ts
//==========================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductsController } from './controllers/products.controller';
import { ProductsPublicController } from './controllers/products-public.controller';
import { ProductVariantsController } from './controllers/product-variants.controller';
import { ProductImportController } from './controllers/product-import.controller';
import { ProductTemplateController } from './controllers/product-template.controller';

import { ProductsService } from './services/products.service';
import { ProductVariantsService } from './services/product-variants.service';
import { ProductImportService } from './services/product-import.service';
import { ProductTemplateService } from './services/product-template.service';

import { ProductsRepository } from './repositories/products.repository';
import { ProductVariantsRepository } from './repositories/product-variants.repository';

import { ProductCategoryGuard } from './validators/product-category.guard';
import { ProductTypeGuard } from './validators/product-type.guard';

import { ProductEntity } from './entities/product.entity';
import { ProductVariantEntity } from './entities/product-variant.entity';

import { MarketplaceModule } from '../../marketplace/marketplace.module';
import { ProductCategoryEntity } from '../../marketplace/product-categories/entities/product-category.entity';
import { ProductTypeEntity } from '../../marketplace/product-types/entities/product-type.entity';
import { ProductUnitEntity } from '../../marketplace/product-units/entities/product-unit.entity';
import { BrandsEntity } from '../../marketplace/brands/entities/brands.entity';
import { WarehouseEntity } from '../inventory/warehouses/entities/warehouses.entity';
import { SupplierEntity } from '../../company/company-supplier/entities/supplier.entity';

@Module({
  imports: [
    // Entity registration (TypeORM metadata)
    TypeOrmModule.forFeature([
      ProductEntity,
      ProductVariantEntity,
      ProductCategoryEntity,
      ProductTypeEntity,
      ProductUnitEntity,
      BrandsEntity,
      WarehouseEntity,
      SupplierEntity,
    ]),

    // External module (categories, product types, brands, dll)
    MarketplaceModule,
  ],

  controllers: [
    ProductsController,
    ProductVariantsController,
    ProductImportController,
    ProductTemplateController,
    ProductsPublicController,
  ],

  providers: [
    // Services
    ProductsService,
    ProductVariantsService,
    ProductImportService,
    ProductTemplateService,

    // Custom repositories
    ProductsRepository,
    ProductVariantsRepository,

    // Guards
    ProductCategoryGuard,
    ProductTypeGuard,
  ],

  exports: [
    // Export services kalau dipakai module lain
    ProductsService,
    ProductVariantsService,
    ProductsRepository,
  ],
})
export class ProductsModule {}
