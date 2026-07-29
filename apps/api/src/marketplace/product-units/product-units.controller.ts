//============================================================================
// D:\aruna\apps\api\src\marketplace\product-units\product-units.controller.ts
//============================================================================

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
import { Query } from "@nestjs/common";
import { ProductUnitsService } from "./product-units.service";
import { CreateProductUnitDto } from "./dto/create-product-unit.dto";
import { UpdateProductUnitDto } from "./dto/update-product-unit.dto";

@Controller("marketplace/product-units")
export class ProductUnitsController {
  constructor(private readonly service: ProductUnitsService) {}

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
    @Body() dto: CreateProductUnitDto,
    @Query("unit_uuid") unitId?: string
  ) {
    return this.service.create(dto, unitId);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() dto: UpdateProductUnitDto) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(@Param("id") id: string) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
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
