//=====================================================================================================
// D:\aruna\apps\api\src\modules\assembled-products\controllers\assembled-products-public.controller.ts
//=====================================================================================================

import {
  Controller,
  Get,
  Param,
  NotFoundException,
} from '@nestjs/common';

import { AssembledProductsService } from '../services/assembled-products.service';

@Controller('assembled-products/public')
export class AssembledProductsPublicController {
  constructor(
    private readonly service: AssembledProductsService,
  ) {}

  @Get('list')
  async list() {
    return this.service.findPublic();
  }

@Get(':slug')
async detail(
  @Param('slug') slug: string,
) {
  const rows = await this.service.findPublic();
  const items = rows?.data || [];

  const data = items.find((item: any) =>
    String(item.slug || item.id)
      .toLowerCase()
      .trim() === slug.toLowerCase().trim()
  );

  if (!data) return { data: null };

  return { data };
}
}