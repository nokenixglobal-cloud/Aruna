//==========================================================================
// D:\aruna\apps\api\src\modules\products\controllers\products.controller.ts
//==========================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ParseUUIDPipe } from '@nestjs/common';
import { ProductsService } from '../services/products.service';
import { CreateProductDto } from '../dto/products/create-product.dto';
import { UpdateProductDto } from '../dto/products/update-product.dto';
import { ProductQueryDto } from '../dto/products/query-product.dto';

@UseGuards(AuthGuard('jwt-user'))
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /* =========================
   * LIST PRODUCTS
   * ========================= */
  @Get()
  async list(
    @Query() query: ProductQueryDto,
    @Req() req: any,
  ) {
    return this.productsService.findAll(query, req.user);
  }

  /* =========================
   * CREATE PRODUCT
   * ========================= */
  @Post()
  async create(
    @Body() dto: CreateProductDto,
    @Req() req: any,
  ) {
    if (!req?.user?.tenant_id) {
      throw new BadRequestException('Tenant tidak valid');
    }

    try {
      return await this.productsService.create(dto, req.user);
    } catch (err: any) {
      console.error('❌ CREATE PRODUCT ERROR:', err);
      throw new BadRequestException(
        err?.message || 'Gagal menyimpan produk',
      );
    }
  }

  /* =========================
   * PRODUCT DETAIL
   * ========================= */
    @Get(':id')
    async detail(
      @Param('id', new ParseUUIDPipe()) id: string,
      @Query('unit_uuid') unit_uuid: string,
      @Req() req: any,
    ) {
      return this.productsService.findOne(id, req.user, unit_uuid);
    }

      /* =========================
      * UPDATE PRODUCT
      * ========================= */
    @Put(':id')
    async update(
      @Param('id', new ParseUUIDPipe()) id: string,
      @Query('unit_uuid') unit_uuid: string,
      @Body() dto: UpdateProductDto,
      @Req() req: any,
    ) {
      if (!req?.user?.tenant_id) {
        throw new BadRequestException('Tenant tidak valid');
      }

      return this.productsService.update(id, dto, req.user, unit_uuid);
    }

  @Patch(':id/publish')
  async publish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.productsService.publish(id, req.user, unit_uuid);
  }

  @Patch(':id/unpublish')
  async unpublish(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.productsService.unpublish(id, req.user, unit_uuid);
  }

  /* =========================
   * VARIANTS
   * ========================= */

  @Get(':id/variants')
  async getVariants(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('unit_uuid') unit_uuid: string,
    @Req() req: any,
  ) {
    return this.productsService.findVariantsByProduct(id, req.user, unit_uuid);
  }

  @Post(':id/variants')
  async createVariant(
    @Param('id') id: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    return this.productsService.createVariant(id, dto, req.user);
  }

  @Put(':id/variants/:variantId')
  async updateVariant(
    @Param('id') id: string,
    @Param('variantId') variantId: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    return this.productsService.updateVariant(
      id,
      variantId,
      dto,
      req.user,
    );
  }

  @Post(':id/variants/bulk')
  async bulkVariants(
    @Param('id') id: string,
    @Body() dto: any,
    @Req() req: any,
  ) {
    return this.productsService.bulkUpsertVariants(
      id,
      dto,
      req.user,
    );
  }
}