//=====================================================================
//apps/api/src/marketplace/controllers/marketplace-brands.controller.ts
//=====================================================================


import { Controller, Get } from '@nestjs/common';
import { MarketplaceBrandsService } from '../services/marketplace-brands.service';

@Controller('marketplace/brands')
export class MarketplaceBrandsController {
  constructor(
    private readonly marketplaceBrandsService: MarketplaceBrandsService,
  ) {}

  @Get()
  async findPublicBrands() {
    const data =
      await this.marketplaceBrandsService.findPublicBrands();

    return { data };
  }
}
