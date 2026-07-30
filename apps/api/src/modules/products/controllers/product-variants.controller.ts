//==================================================================================
// apps\api\src\modules\products\controllers\product-variants.controller.ts
//==================================================================================

import {
  Controller,
  Post,
  Put,
  Param,
  Body,
  Get,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ProductsService } from '../services/products.service';
import { CreateVariantDto } from '../dto/product-variants/create-variant.dto';
import { UpdateVariantDto } from '../dto/product-variants/update-variant.dto';
import { BulkUpsertVariantDto } from '../dto/product-variants/bulk-upsert-variant.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('products/:productId/variants')
export class ProductVariantsController {
  constructor(private readonly productsService: ProductsService) {}

  /* =========================
   * LIST VARIANTS
   * ========================= */
  @Get()
  async list(
    @Param('productId') productId: string,
    @Req() req: any,
  ) {
    if (!req?.user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    return this.productsService.findVariantsByProduct(
      productId,
      req.user,
    );
  }

  /* =========================
   * CREATE VARIANT
   * ========================= */
  @Post()
  async create(
    @Param('productId') productId: string,
    @Body() dto: CreateVariantDto,
    @Req() req: any,
  ) {
    if (!req?.user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    return this.productsService.createVariant(
      productId,
      dto,
      req.user,
    );
  }

  /* =========================
   * UPDATE VARIANT
   * ========================= */
  @Put(':variantId')
  async update(
    @Param('productId') productId: string,
    @Param('variantId') variantId: string,
    @Body() dto: UpdateVariantDto,
    @Req() req: any,
  ) {
    if (!req?.user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    return this.productsService.updateVariant(
      productId,
      variantId,
      dto,
      req.user,
    );
  }

  /* =========================
   * BULK UPSERT VARIANTS
   * ========================= */
  @Post('bulk')
  async bulkUpsert(
    @Param('productId') productId: string,
    @Body() dto: BulkUpsertVariantDto,
    @Req() req: any,
  ) {
    if (!req?.user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    return this.productsService.bulkUpsertVariants(
      productId,
      dto,
      req.user,
    );
  }
}