//============================================================================
// apps\api\src\master\master-product-units\product-units.controller.ts
//============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  ParseUUIDPipe,
} from "@nestjs/common";

import { ProductUnitsService } from "./product-units.service";
import { CreateProductUnitDto } from "./dto/create-product-unit.dto";
import { UpdateProductUnitDto } from "./dto/update-product-unit.dto";

@Controller("master/product-units")
export class ProductUnitsController {
  constructor(
    private readonly service: ProductUnitsService,
  ) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(":id")
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateProductUnitDto,
  ) {
    return this.service.create(dto);
  }

  @Put(":id")
  update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductUnitDto,
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return this.service.remove(id);
  }
}