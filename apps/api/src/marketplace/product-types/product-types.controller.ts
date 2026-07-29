//==========================================================================
// D:\aruna\apps\api\src\marketplace\product-types\product-types.controller.ts
//==========================================================================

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

import { ProductTypesService } from "./product-types.service";

@Controller("marketplace/product-types")
export class ProductTypesController {
  constructor(private readonly service: ProductTypesService) {}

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
    @Body() dto: any,
    @Query("unit_uuid") unitId?: string
  ) {
    return this.service.create(dto, unitId);
  }

  @Put(":id")
  update(@Param("id") id: string, @Body() dto: any) {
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