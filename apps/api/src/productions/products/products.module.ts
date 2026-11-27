//==========================================================
// apps\api\src\productions\products\products.module.ts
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

import { ProductCategoryConfigurationEntity } from '../product-categories-configuration/entities/product-category-configuration.entity';
import { ProductTypeConfigurationEntity } from '../product-types-configuration/entities/product-type-configuration.entity';

import { ProductCategoriesConfigurationModule } from '../product-categories-configuration/product-categories-configuration.module';
import { ProductTypesConfigurationModule } from '../product-types-configuration/product-types-configuration.module';
import { ProductUnitEntity } from '../../master/master-product-units/entities/product-unit.entity';
import { BrandConfigurationModule } from "../brand-configuration/brand-configuration.module";
import { WarehouseEntity } from '../../modules/inventory/warehouses/entities/warehouses.entity';
import { SupplierEntity } from '../../company/company-supplier/entities/supplier.entity';



@Module({
  imports: [
    // Entity registration (TypeORM metadata)
    TypeOrmModule.forFeature([
      ProductEntity,
      ProductVariantEntity,
      ProductCategoryConfigurationEntity,
      ProductTypeConfigurationEntity,
      ProductUnitEntity,
      WarehouseEntity,
      SupplierEntity,
    ]),

    ProductCategoriesConfigurationModule,
    ProductTypesConfigurationModule,

    // Brand configuration service
    BrandConfigurationModule,
  ],

  controllers: [
    ProductsController,
    ProductVariantsController,
    ProductImportController,
    ProductTemplateController,
    ProductsPublicController,
  ],

  providers: [
    ProductsService,
    ProductVariantsService,
    ProductImportService,
    ProductTemplateService,

    ProductsRepository,
    ProductVariantsRepository,

    ProductCategoryGuard,
    ProductTypeGuard,
  ],

  exports: [
    ProductsService,
    ProductVariantsService,
    ProductsRepository,
  ],
})
export class ProductsModule {}
