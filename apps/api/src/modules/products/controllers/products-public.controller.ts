//=================================================================================
// D:\aruna\apps\api\src\modules\products\controllers\products-public.controller.ts
//=================================================================================

import {
  Controller,
  Get,
  Param,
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

  // WAJIB letakkan DI ATAS @Get(':slug') lain jika ada
  @Get(':slug')
  async detail(@Param('slug') slug: string) {
    const data = await this.productsService.findPublicOne(slug);
    if (!data) {
      throw new NotFoundException();
    }
    return { data };
  }
}