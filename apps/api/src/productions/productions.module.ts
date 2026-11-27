//===============================================
// apps\api\src\productions\productions.module.ts
//===============================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BrandConfigurationModule } from "./brand-configuration/brand-configuration.module";
import { ManufacturProductionModule } from "./manufacturing/manufactur-production.module";
import { PopulationModule } from "./population/population.module";
import { ProductCategoriesConfigurationModule } from './product-categories-configuration/product-categories-configuration.module';
import { ProductClassesModule } from './product-classes/product-classes.module';
import { ProductTypesConfigurationModule } from './product-types-configuration/product-types-configuration.module';
import { ProductUnitConfigurationModule } from './product-unit-configuration/product-unit-configuration.module';

@Module({
  imports: [
    // 🔥 REGISTER ENTITY  
    TypeOrmModule.forFeature([
    ]),
      BrandConfigurationModule,
      ManufacturProductionModule,
      PopulationModule,
      ProductCategoriesConfigurationModule,
      ProductClassesModule,
      ProductTypesConfigurationModule, 
      ProductUnitConfigurationModule,  
  ],

  controllers: [],
  providers: [],
  exports: [
  ],
})
export class ProductionsModule {}
