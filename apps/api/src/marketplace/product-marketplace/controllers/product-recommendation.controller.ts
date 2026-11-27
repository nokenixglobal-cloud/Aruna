// ======================================================
// apps/api/src/marketplace/product-recommendation/controllers/product-recommendation.controller.ts
// ======================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { ProductRecommendationService } from '../services/product-recommendation.service';

import { CreateProductRecommendationDto } from '../dto/create-product-recommendation.dto';
import { UpdateProductRecommendationDto } from '../dto/update-product-recommendation.dto';
import { ProductRecommendationQueryDto } from '../dto/product-recommendation-query.dto';

import { CreateProductViewDto } from '../dto/create-product-view.dto';

@Injectable()
class OptionalUserJwtGuard extends AuthGuard('jwt-user') {
  handleRequest(_error: unknown, user: any) {
    return user ?? null;
  }
}

@Controller('marketplace/product-recommendation')
export class ProductRecommendationController {
  constructor(
    private readonly service: ProductRecommendationService,
  ) {}

  // ======================================================
  // GET ALL SETTINGS
  // ======================================================

  @Get()
  async findAll(
    @Query() query: ProductRecommendationQueryDto,
  ) {
    if (query.code) {
      return this.service.findByCode(query.code);
    }

    if (query.is_active === true) {
      return this.service.findActive();
    }

    return this.service.findAll();
  }

  // ======================================================
  // RECORD PRODUCT VIEW
  //
  // POST /api/marketplace/product-recommendation/views
  // ======================================================

  @Post('views')
  @UseGuards(OptionalUserJwtGuard)
  async recordProductView(
    @Body() dto: CreateProductViewDto,
    @Req() req: any,
  ) {
    return this.service.recordProductView(dto, req.user ?? null);
  }

  @Get('activity/:productId')
  async getProductActivity(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Query('productSource') productSource?: 'PRODUCT' | 'ASSEMBLED',
  ) {
    return this.service.getProductActivity(productId, productSource ?? 'PRODUCT');
  }

  /** Public discovery shelves used by the marketplace catalog. */
  @Get('discovery/:type')
  async getDiscovery(
    @Param('type') type: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.getDiscovery(type, limit);
  }

  // ======================================================
  // GET RECOMMENDATION PRODUCTS
  //
  // GET /api/marketplace/product-recommendation/:code/products
  //
  // Example:
  // GET /api/marketplace/product-recommendation/SIMILAR_PRODUCTS/products?productId=UUID
  // ======================================================

  @Get(':code/products')
  async getRecommendations(
    @Param('code') code: string,
    @Query('productId') productId?: string,
    @Query('productSource')
    productSource?: 'PRODUCT' | 'ASSEMBLED',
  ) {
    return this.service.getRecommendations(
      code,
      productId,
      productSource ?? 'PRODUCT',
    );
  }

  // ======================================================
  // GET SETTING BY CODE
  // ======================================================

  @Get(':code')
  async findByCode(
    @Param('code') code: string,
  ) {
    return this.service.findByCode(code);
  }

  // ======================================================
  // CREATE SETTING
  // ======================================================

  @Post()
  async create(
    @Body() dto: CreateProductRecommendationDto,
  ) {
    return this.service.create(dto);
  }

  // ======================================================
  // UPDATE SETTING
  // ======================================================

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductRecommendationDto,
  ) {
    return this.service.update(id, dto);
  }

  // ======================================================
  // DELETE SETTING
  // ======================================================

  @Delete(':id')
  async remove(
    @Param('id') id: string,
  ) {
    return this.service.remove(id);
  }
}
