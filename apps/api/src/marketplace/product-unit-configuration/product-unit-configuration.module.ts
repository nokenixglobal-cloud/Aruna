//==================================================================================================
// D:\aruna\apps\api\src\marketplace\product-unit-configuration\product-unit-configuration.module.ts
//==================================================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductUnitConfigurationService } from './product-unit-configuration.service';
import { ProductUnitConfigurationController } from './product-unit-configuration.controller';

import { ProductUnitConfigurationEntity } from './entities/product-unit-configuration.entity';
import { ProductUnitEntity } from '../product-units/entities/product-unit.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductUnitConfigurationEntity,
      ProductUnitEntity,
    ]),
  ],
  controllers: [ProductUnitConfigurationController],
  providers: [ProductUnitConfigurationService],
})
export class ProductUnitConfigurationModule {}