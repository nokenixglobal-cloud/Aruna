//==========================================================================
//apps\api\src\marketplace\product-marketplace\product-marketplace.module.ts
//==========================================================================

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ProductRecommendationController } from './controllers/product-recommendation.controller';
import { MarketplaceBrandsController } from './controllers/marketplace-brands.controller';
import { MarketplaceCatalogController } from './controllers/marketplace-catalog.controller';

import { ProductRecommendationService } from './services/product-recommendation.service';
import { MarketplaceBrandsService } from './services/marketplace-brands.service';
import { MarketplaceCatalogService } from './services/marketplace-catalog.service';


import { ProductRecommendationSettingsRepository } from './repositories/product-recommendation-settings.repository';
import { ProductRecommendationItemsRepository } from './repositories/product-recommendation-items.repository';
import { ProductViewRepository } from './repositories/product-view.repository';
import { ProductViewEntity } from './entities/product-view.entity';
import { ProductRecommendationSettingsEntity } from './entities/product-recommendation-settings.entity';
import { ProductRecommendationItemsEntity } from './entities/product-recommendation-items.entity';
import { ProductEntity } from '../../productions/products/entities/product.entity';
import { BrandConfigurationEntity } from '../../productions/brand-configuration/entities/brand-configuration.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductRecommendationSettingsEntity,
      ProductRecommendationItemsEntity,
      ProductViewEntity,
      ProductEntity,
      BrandConfigurationEntity,
    ]),
  ],

  controllers: [
    ProductRecommendationController,
    MarketplaceBrandsController,
    MarketplaceCatalogController,
  ],

  providers: [
    ProductRecommendationService,
    MarketplaceBrandsService,
    MarketplaceCatalogService,
    ProductRecommendationSettingsRepository,
    ProductRecommendationItemsRepository,
    ProductViewRepository,
  ],

  exports: [
    ProductRecommendationService,
  ],
})
export class ProductMarketplaceModule {}
