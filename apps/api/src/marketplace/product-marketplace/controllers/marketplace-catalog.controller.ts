import { Controller, Get, Query } from '@nestjs/common';
import { MarketplaceCatalogService } from '../services/marketplace-catalog.service';

@Controller('marketplace')
export class MarketplaceCatalogController {
  constructor(private readonly marketplaceCatalogService: MarketplaceCatalogService) {}

  @Get('categories')
  async findPublicCategories() {
    const data = await this.marketplaceCatalogService.findPublicCategories();
    return { data };
  }

  @Get('product-types')
  async findPublicProductTypes(@Query('category_id') categoryId?: string) {
    const data = await this.marketplaceCatalogService.findPublicProductTypes(categoryId);
    return { data };
  }
}
