//=======================================================================
// apps/api/src/master/master-product-types/product-types.controller.ts
//=======================================================================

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

import { ProductTypesService } from "./product-types.service";
import { CreateProductTypeDto } from "./dto/create-product-type.dto";
import { UpdateProductTypeDto } from "./dto/update-product-type.dto";

@Controller("master/product-types")
export class ProductTypesController {
  constructor(
    private readonly service: ProductTypesService,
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
    @Body() dto: CreateProductTypeDto,
  ) {
    return this.service.create(dto);
  }

  // ==================================================
  // UPDATE MASTER
  // ==================================================

  @Put(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateProductTypeDto,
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

