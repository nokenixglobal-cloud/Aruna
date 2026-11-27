//=================================================================================
// apps/api/src/master/master-product-categories/product-categories.controller.ts
//=================================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
} from "@nestjs/common";

import { ProductCategoriesService } from "./product-categories.service";
import { CreateProductCategoryDto } from "./dto/create-product-category.dto";
import { UpdateProductCategoryDto } from "./dto/update-product-category.dto";

@Controller("master/product-categories")
export class ProductCategoriesController {
  constructor(
    private readonly service: ProductCategoriesService,
  ) {}

  // ==================================================
  // MASTER
  // ==================================================

  @Get()
  findAll() {
    return this.service.findAll();
  }

  // ==================================================
  // CREATE MASTER
  // ==================================================

  @Post()
  create(
    @Body() dto: CreateProductCategoryDto,
  ) {
    return this.service.create(dto);
  }

  // ==================================================
  // UPDATE MASTER
  // ==================================================

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductCategoryDto,
  ) {
    return this.service.update(id, dto);
  }

  // ==================================================
  // TOGGLE MASTER
  // ==================================================

  @Patch(":id/toggle")
  toggle(
    @Param("id") id: string,
  ) {
    return this.service.toggle(id);
  }

  // ==================================================
  // DELETE MASTER
  // ==================================================

  @Delete(":id")
  remove(
    @Param("id") id: string,
  ) {
    return this.service.remove(id);
  }
}

