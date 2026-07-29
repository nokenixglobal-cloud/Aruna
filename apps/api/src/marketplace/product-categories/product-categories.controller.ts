//===============================================================================
// D:\aruna\apps\api\src\marketplace\product-categories\product-categories.controller.ts
//===============================================================================

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from "@nestjs/common";

import { ProductCategoriesService } from "./product-categories.service";
import { CreateProductCategoryDto } from "./dto/create-product-category.dto";
import { UpdateProductCategoryDto } from "./dto/update-product-category.dto";

@Controller("marketplace/product-categories")
export class ProductCategoriesController {
  constructor(private readonly service: ProductCategoriesService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get("unit/:unitId")
  findForUnit(@Param("unitId") unitId: string) {
    return this.service.findForUnit(unitId);
  }

  @Post()
  create(
    @Body() dto: CreateProductCategoryDto,
    @Query("unit_uuid") unitId?: string
  ) {
    return this.service.create(dto, unitId);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() dto: UpdateProductCategoryDto) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(@Param("id") id: string) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(
    @Param("id") id: string,
    @Query("unit_uuid") unitId?: string
  ) {
    if (unitId) {
      return this.service.removeForUnit(unitId, id);
    }

    return this.service.remove(id);
  }

  @Delete("unit/:unitId/:id")
  removeForUnit(
    @Param("unitId") unitId: string,
    @Param("id") id: string
  ) {
    return this.service.removeForUnit(unitId, id);
  }
}