//==================================================================================
// apps\api\src\productions\products\controllers\product-variants.controller.ts
//==================================================================================

import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import { AuthGuard } from '@nestjs/passport';
import { RequireTenantMenuRoute } from '../../../core/authz/tenant-menu.decorator';

import { ProductVariantsService } from '../services/product-variants.service';

import { CreateVariantDto } from '../dto/product-variants/create-variant.dto';
import { UpdateVariantDto } from '../dto/product-variants/update-variant.dto';
import { BulkUpsertVariantDto } from '../dto/product-variants/bulk-upsert-variant.dto';

@UseGuards(AuthGuard('jwt-user'))
@RequireTenantMenuRoute('/dashboard/:contextUuid/persediaan/products')
@Controller('products/:productId/variants')
export class ProductVariantsController {
  constructor(
    private readonly productVariantsService: ProductVariantsService,
  ) {}

  /* =========================================================================
   * LIST VARIANTS
   * ========================================================================= */

  @Get()
  async list(
    @Param('productId', new ParseUUIDPipe())
    productId: string,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Req() req: any,
  ) {
    return this.productVariantsService.findVariantsByProduct(
      productId,
      req.user,
      unit_uuid,
    );
  }

  /* =========================================================================
   * CREATE VARIANT
   * ========================================================================= */

  @Post()
  async create(
    @Param('productId', new ParseUUIDPipe())
    productId: string,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Body()
    dto: CreateVariantDto,

    @Req() req: any,
  ) {
    return this.productVariantsService.createVariant(
      productId,
      dto,
      req.user,
      unit_uuid,
    );
  }

  /* =========================================================================
   * UPDATE VARIANT
   * ========================================================================= */

  @Put(':variantId')
  async update(
    @Param('productId', new ParseUUIDPipe())
    productId: string,

    @Param('variantId', new ParseUUIDPipe())
    variantId: string,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Body()
    dto: UpdateVariantDto,

    @Req() req: any,
  ) {
    return this.productVariantsService.updateVariant(
      productId,
      variantId,
      dto,
      req.user,
      unit_uuid,
    );
  }

  /* =========================================================================
   * BULK UPSERT VARIANTS
   * ========================================================================= */

  @Post('bulk')
  async bulkUpsert(
    @Param('productId', new ParseUUIDPipe())
    productId: string,

    @Query('unit_uuid')
    unit_uuid: string | undefined,

    @Body()
    dto: BulkUpsertVariantDto,

    @Req() req: any,
  ) {
    return this.productVariantsService.bulkUpsertVariants(
      productId,
      dto,
      req.user,
      unit_uuid,
    );
  }
}
