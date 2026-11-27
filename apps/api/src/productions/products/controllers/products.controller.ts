//==========================================================================
// apps\api\src\productions\products\controllers\products.controller.ts
//==========================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';

import { ProductsService } from '../services/products.service';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { CreateProductDto } from '../dto/products/create-product.dto';
import { UpdateProductDto } from '../dto/products/update-product.dto';
import { ProductQueryDto } from '../dto/products/query-product.dto';

@UseGuards(AuthGuard('jwt-user'))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  /* =====================================================
   * LIST PRODUCTS
   * ===================================================== */

  @Get()
  // POS reads the catalog while selling; write endpoints remain Persediaan-only.
  @RequireTenantMenuRoute([
    '/dashboard/:contextUuid/persediaan/products',
    '/dashboard/:contextUuid/penjualan',
  ])
  async list(
    @Query() query: ProductQueryDto,
    @Req() req: any,
  ) {
    try {
      return await this.productsService.findAll(
        query,
        req.user,
      );
    } catch (err: any) {
      console.error(
        '❌ GET PRODUCTS ERROR:',
        err,
      );

      throw err;
    }
  }

  /* =====================================================
   * CREATE PRODUCT
   * ===================================================== */

  @Post()
  async create(
    @Body() dto: CreateProductDto,
    @Req() req: any,
  ) {
    try {
      return await this.productsService.create(
        dto,
        req.user,
      );
    } catch (err: any) {
      console.error(
        '❌ CREATE PRODUCT ERROR:',
        err,
      );

      throw err;
    }
  }

  /* =====================================================
   * PRODUCT DETAIL
   * ===================================================== */

  @Get(':id')
  async detail(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.findOne(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * UPDATE PRODUCT
   * ===================================================== */

  @Put(':id')
  async update(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Body()
    dto: UpdateProductDto,

    @Req()
    req: any,
  ) {
    return this.productsService.update(
      id,
      dto,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * PUBLISH
   * ===================================================== */

  @Patch(':id/publish')
  async publish(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.publish(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * UNPUBLISH
   * ===================================================== */

  @Patch(':id/unpublish')
  async unpublish(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.unpublish(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * TOGGLE ACTIVE PRODUCT
   * ===================================================== */

  @Patch(':id/toggle-active')
  async toggleActive(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.toggleActive(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * TOGGLE ACTIVE VARIANT
   * ===================================================== */

  @Patch(':productId/variants/:variantId/toggle-active')
  async toggleVariantActive(
    @Param(
      'productId',
      new ParseUUIDPipe(),
    )
    productId: string,

    @Param(
      'variantId',
      new ParseUUIDPipe(),
    )
    variantId: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.toggleVariantActive(
      productId,
      variantId,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * DELETE VARIANT
   * ===================================================== */

  @Delete(':productId/variants/:variantId')
  async deleteVariant(
    @Param(
      'productId',
      new ParseUUIDPipe(),
    )
    productId: string,

    @Param(
      'variantId',
      new ParseUUIDPipe(),
    )
    variantId: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.deleteVariant(
      productId,
      variantId,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }

  /* =====================================================
   * DELETE PRODUCT
   * ===================================================== */

  @Delete(':id')
  async delete(
    @Param(
      'id',
      new ParseUUIDPipe(),
    )
    id: string,

    @Query('tenant_id')
    tenant_id: string | undefined,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productsService.delete(
      id,
      req.user,
      tenant_id,
      unit_uuid,
    );
  }
}
