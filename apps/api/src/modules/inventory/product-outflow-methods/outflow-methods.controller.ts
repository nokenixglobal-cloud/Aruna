//=============================================================================
// D:\aruna\apps\api\src\modules\inventory\product-outflow-methods\outflow-methods.controller.ts
//=============================================================================

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from "@nestjs/common";

import { OutflowMethodsService } from "./outflow-methods.service";
import { CreateOutflowMethodDto } from "./dto/create-outflow-method.dto";
import { UpdateOutflowMethodDto } from "./dto/update-outflow-method.dto";

@Controller("units/:unitUuid/product-outflow-methods")
export class OutflowMethodsController {
  constructor(
    private readonly service: OutflowMethodsService
  ) {}

  @Get()
  findAll(
    @Param("unitUuid") unitUuid: string
  ) {
    return this.service.findAll(unitUuid);
  }

  @Post()
  create(
    @Param("unitUuid") unitUuid: string,
    @Body() dto: CreateOutflowMethodDto
  ) {
    return this.service.create(
      unitUuid,
      dto
    );
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateOutflowMethodDto
  ) {
    return this.service.update(id, dto);
  }

  @Patch(":id/toggle")
  toggle(
    @Param("id") id: string
  ) {
    return this.service.toggle(id);
  }

  @Delete(":id")
  remove(
    @Param("id") id: string
  ) {
    return this.service.remove(id);
  }
}