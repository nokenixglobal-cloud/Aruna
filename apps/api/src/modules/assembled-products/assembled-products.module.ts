//==============================================================================
// D:\aruna\apps\api\src\modules\assembled-products\assembled-products.module.ts
//==============================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AssembledProductEntity } from './entities/assembled-product.entity';
import { AssembledComponentEntity } from './entities/assembled-component.entity';
import { ProductAssembledComponentEntity } from './entities/product-assembled-component.entity';
import { ProductAssembledCostSnapshotEntity } from './entities/product-assembled-cost-snapshot.entity';

import { AssembledProductsRepository } from './repositories/assembled-products.repository';
import { AssembledComponentRepository } from './repositories/assembled-component.repository';

import { AssembledProductsService } from './services/assembled-products.service';
import { AssembledComponentsService } from './services/assembled-components.service'; 

import { AssembledProductsController } from './controllers/assembled-products.controller';
import { AssembledComponentsController } from './controllers/assembled-components.controller'; 
import { AssembledProductsPublicController } from './controllers/assembled-products-public.controller'; 

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AssembledProductEntity,
      AssembledComponentEntity,
      ProductAssembledComponentEntity,
      ProductAssembledCostSnapshotEntity,
    ]),
  ],

  controllers: [
    AssembledProductsController,
    AssembledComponentsController,
    AssembledProductsPublicController,
  ],

  providers: [
    AssembledProductsService,
    AssembledProductsRepository,
    AssembledComponentsService, // 🔥 TAMBAH
    AssembledComponentRepository,
  ],

  exports: [
    AssembledProductsService,
    AssembledProductsRepository,
    AssembledComponentsService, // 🔥 OPSIONAL (bagus untuk reuse)
    TypeOrmModule,
  ],
})
export class AssembledProductsModule {}