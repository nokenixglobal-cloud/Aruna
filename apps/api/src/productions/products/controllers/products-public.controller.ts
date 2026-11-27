//=================================================================================
// apps\api\src\productions\products\controllers\products-public.controller.ts
//=================================================================================

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  NotFoundException,
} from '@nestjs/common';

import { ProductsService } from '../services/products.service';

@Controller('products/public')
export class ProductsPublicController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  @Get('list')
  async list() {
    return this.productsService.findPublic();
  }

  @Get('store/:ownerType/:ownerId')
  async store(
    @Param('ownerType') ownerType: string,
    @Param('ownerId') ownerId: string,
  ) {
    return this.productsService.findPublicStore(ownerType, ownerId);
  }

  // WAJIB letakkan DI ATAS @Get(':slug') lain jika ada
  @Get(':slug')
  async detail(@Param('slug') slug: string) {
    const data = await this.productsService.findPublicOne(slug);
    if (!data) {
      throw new NotFoundException();
    }
    return { data };
  }

  @Post(':productId/shipping-rates')
  async shippingRates(
    @Param('productId') productId: string,
    @Body() body: { postal_code?: string; variant_id?: string; quantity?: number },
    @Req() req: any,
  ) {
    return this.productsService.getPublicShippingRates(
      productId,
      body?.postal_code,
      String(req.ip ?? req.socket?.remoteAddress ?? 'unknown'),
      body?.variant_id,
      body?.quantity,
    );
  }
}
